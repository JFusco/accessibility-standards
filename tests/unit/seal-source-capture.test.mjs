import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { constants, createDecipheriv, createHash, generateKeyPairSync, privateDecrypt } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { gunzipSync } from 'node:zlib';

const root = new URL('../..', import.meta.url);
const sha = text => createHash('sha256').update(text).digest('hex');
const stageScan = `
from pathlib import Path
import json
import runpy
import sys

sys.path.insert(0, 'scripts')
stage = runpy.run_path('scripts/source-scan.selftest.py')['scan_fixture']
stage(Path(sys.argv[1]), attempt=int(sys.argv[2]), **json.load(sys.stdin))
`;

test('the producer seals both present and missing fragments at scan time', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'source-capture-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const fixture = JSON.parse(await readFile(new URL('tests/fixtures/source-evidence.json', root), 'utf8'));
  const present = fixture.url;
  const missing = 'https://www.w3.org/WAI/missing-example/';
  const earlier = { [present]: fixture.html, [missing]: '<p>Original page without the fragment</p>' };
  const later = { [present]: '<p id="scope">New text</p>', [missing]: '<p id="scope">Fragment restored</p>' };
  const locators = { [present]: fixture.locators, [missing]: fixture.locators };
  const legacy = sha('Legacy reviewed text');
  const baseline = { [present]: legacy, [missing]: legacy };
  function stage(attempt, responses) {
    execFileSync('python3', ['-c', stageScan, directory, String(attempt)], {
      cwd: root, input: JSON.stringify({ responses, locators, baseline }),
    });
  }

  stage(1, earlier);
  const input = join(directory, 'capture-1.json');
  const output = join(directory, 'capture-1.sealed');
  const recipient = join(directory, 'recipient.pem');
  const original = await readFile(input);
  const manifest = JSON.parse(await readFile(join(directory, 'evidence-1.json'), 'utf8'));
  const { origin } = manifest;
  assert.equal(manifest.sealedCapture, true);
  assert.deepEqual(origin, { run: 17, attempt: 1, revision: 'a'.repeat(40) });
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
  await writeFile(recipient, publicKey.export({ type: 'spki', format: 'pem' }));
  execFileSync(process.execPath, ['scripts/seal-source-capture.mjs', input, recipient, output], {
    cwd: root,
    env: { ...process.env, GITHUB_RUN_ID: String(origin.run), GITHUB_RUN_ATTEMPT: String(origin.attempt),
      GITHUB_SHA: origin.revision },
  });
  await assert.rejects(readFile(input), { code: 'ENOENT' });

  stage(2, later);
  const live = JSON.parse(await readFile(join(directory, 'evidence-2.json'), 'utf8'));
  assert.equal(live.origin.attempt, 2);
  const sealed = await readFile(output, 'utf8');
  assert.ok(!sealed.includes(fixture.passage));
  const record = JSON.parse(sealed);
  function open(attempt, tag = record.tag) {
    const key = privateDecrypt({ key: privateKey, padding: constants.RSA_PKCS1_OAEP_PADDING, oaepHash: 'sha256' },
      Buffer.from(record.key, 'base64'));
    const cipher = createDecipheriv('aes-256-gcm', key, Buffer.from(record.nonce, 'base64'), { authTagLength: 16 });
    cipher.setAAD(Buffer.from(JSON.stringify([origin.run, attempt, origin.revision, record.recipient])));
    cipher.setAuthTag(Buffer.from(tag, 'base64'));
    return gunzipSync(Buffer.concat([cipher.update(Buffer.from(record.ciphertext, 'base64')), cipher.final()]));
  }
  const opened = open(1);
  assert.deepEqual(opened, original);
  const capture = JSON.parse(opened);
  assert.deepEqual(capture.origin, origin);
  assert.equal(capture.documents.length, 2);
  for (const [url, html] of Object.entries(earlier)) {
    const entry = manifest.documents.find(row => row.observation.url === url);
    const liveEntry = live.documents.find(row => row.observation.url === url);
    const saved = capture.documents.find(document => document.url === url);
    assert.equal(entry.observation.baseline, legacy);
    assert.equal(entry.reviewed, null);
    assert.equal(entry.observed.edition, null);
    assert.equal(saved.html, html);
    assert.equal(sha(saved.html), entry.observed.representation);
    assert.equal(saved.representation, entry.observed.representation);
    assert.equal(liveEntry.observed.representation, sha(later[url]));
    assert.notEqual(liveEntry.observed.representation, saved.representation);
    assert.ok(liveEntry.observed.passages.scope);
    if (url === missing) {
      assert.equal(entry.observation.status, 'missing-locator');
      assert.deepEqual(entry.observation.missing_anchors, ['scope']);
      assert.deepEqual(entry.observed.passages, {});
    } else {
      assert.equal(entry.observation.status, 'changed');
      assert.equal(sha(fixture.text), entry.observed.sha256);
      const { start, end, sha256 } = entry.observed.passages.scope;
      const passage = Array.from(fixture.text).slice(start, end).join('');
      assert.equal(passage, fixture.passage);
      assert.equal(sha(passage), sha256);
    }
  }

  assert.throws(() => open(2));
  const tampered = Buffer.from(record.tag, 'base64');
  tampered[0] ^= 1;
  assert.throws(() => open(1, tampered.toString('base64')));
});
