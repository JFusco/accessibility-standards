import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const workflow = new URL('../../.github/workflows/release.yml', import.meta.url);
const freshnessWorkflow = new URL('../../.github/workflows/standards-freshness.yml', import.meta.url);
const releaseConfig = new URL('../../.releaserc.cjs', import.meta.url);
const packageFile = new URL('../../package.json', import.meta.url);
const packedConsumerVerifier = new URL('../../scripts/verify-packed-consumer.mjs', import.meta.url);
const root = fileURLToPath(new URL('../..', import.meta.url));
const require = createRequire(import.meta.url);
const { releasePayload } = require('../../scripts/notify-pin-courier.cjs');
const scannerAuthor = { type: 'Bot', login: 'github-actions[bot]' };

async function ghFixture(t) {
  const directory = await mkdtemp(join(tmpdir(), 'a11y-gh-'));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const log = join(directory, 'writes.jsonl');
  const env = {
    PATH: directory + delimiter + process.env.PATH,
    GITHUB_REPOSITORY: 'JFusco/accessibility-standards',
    GH_FIXTURE_LOG: log,
  };
  await writeFile(join(directory, 'gh'), `#!/usr/bin/env node
const fs = require('node:fs');
const args = process.argv.slice(2);
if (args.some(arg => arg.endsWith('/actions/runs/17/artifacts'))) {
  require('node:assert/strict').deepEqual(args, [
    'api', '--method', 'GET', 'repos/JFusco/accessibility-standards/actions/runs/17/artifacts',
    '-f', 'name=standards-observations', '--paginate', '--jq',
    '.artifacts[] | select(.name == "standards-observations") | .id',
  ]);
  const page = JSON.parse(process.env.GH_FIXTURE_ARTIFACTS);
  if (!page) process.exit(1);
  for (const artifact of page.artifacts.filter(item => item.name === 'standards-observations')) {
    console.log(artifact.id);
  }
} else if (args.includes('--paginate')) {
  process.stdout.write(process.env.GH_FIXTURE_ISSUES);
} else {
  const body = JSON.parse(fs.readFileSync(0, 'utf8'));
  fs.appendFileSync(process.env.GH_FIXTURE_LOG, JSON.stringify({ args, body }) + '\\n');
}
`, { mode: 0o700 });
  return {
    directory,
    env,
    async writes() {
      const lines = (await readFile(log, 'utf8')).trim();
      return lines ? lines.split('\n').map(line => JSON.parse(line)) : [];
    },
    reset: () => writeFile(log, ''),
  };
}

async function reconcile(t, fixture) {
  fixture ??= await ghFixture(t);
  const scan = join(fixture.directory, 'scan.json');
  return async (mode, rows, issues = [], runId = '1', individualSource = '') => {
    await fixture.reset();
    await writeFile(scan, JSON.stringify({ mode, documents: [rows].flat() }));
    execFileSync(process.execPath, ['scripts/source-issues.mjs', scan], {
      cwd: root,
      encoding: 'utf8',
      stdio: 'pipe',
      env: { ...fixture.env, GH_FIXTURE_ISSUES: JSON.stringify([issues]), GITHUB_RUN_ID: runId,
        GITHUB_RUN_ATTEMPT: '1', GITHUB_SHA: 'a'.repeat(40),
        EVIDENCE_ARTIFACT_ID: runId, EVIDENCE_ARTIFACT_DIGEST: 'b'.repeat(64), INDIVIDUAL_SOURCE: individualSource },
    });
    return fixture.writes();
  };
}

test('release uses tokenless trusted publishing after complete package verification', async () => {
  const source = await readFile(workflow, 'utf8');
  assert.match(source, /id-token: write/);
  assert.match(source, /pnpm run verify:ci/);
  assert.match(source, /verify-packed-consumer\.mjs/);
  assert.match(source, /npm pack --dry-run --ignore-scripts/);
  assert.match(source, /GITHUB_TOKEN: \$\{\{ github\.token \}\}/);
  assert.doesNotMatch(source, /NPM_TOKEN|NODE_AUTH_TOKEN|registry-url/);
});

test('release metadata matches the public GitHub repository and version policy', async () => {
  const config = await readFile(releaseConfig, 'utf8');
  const pkg = JSON.parse(await readFile(packageFile, 'utf8'));
  assert.match(pkg.scripts['verify:ci'], /^pnpm release:preflight && /);
  assert.equal(pkg.repository.url, 'git+https://github.com/JFusco/accessibility-standards.git');
  assert.deepEqual(pkg.publishConfig, { access: 'public', provenance: true });
  assert.match(config, /\{ breaking: true, release: 'major' \}/);
  assert.match(config, /\{ type: 'feat', release: 'minor' \}/);
  assert.match(config, /assets: \['CHANGELOG\.md', 'package\.json'/);
});

test('freshness reruns restore a missing compatibility report and preserve an existing report', async t => {
  const source = await readFile(freshnessWorkflow, 'utf8');
  assert.match(source, /^  actions: read$/m);
  const lookup = /id: compatibility\n[^]*?run: \|\n((?: {10}[^\n]*\n)+)/.exec(source);
  const archive = /id: evidence\n[\s\S]*?name: standards-evidence-\$\{\{ github\.run_attempt \}\}/.exec(source);
  const compatibilityUpload = /if: steps\.compatibility\.outputs\.missing == 'true'\n\s+with:\n\s+name: standards-observations\n\s+path: \$\{\{ runner\.temp \}\}\/standards-scan\.json\n\s+if-no-files-found: error\n/.exec(source);
  assert.ok(lookup && archive && compatibilityUpload);
  assert.ok(lookup.index < archive.index && archive.index < compatibilityUpload.index
    && compatibilityUpload.index < source.indexOf('name: Reconcile source review issues'));

  const fixture = await ghFixture(t);
  const output = join(fixture.directory, 'output');
  const previous = { id: 44, name: 'standards-observations', digest: 'sha256:' + 'a'.repeat(64) };
  for (const [artifacts, expectedStatus, expectedOutput] of [
    [[{ id: 45, name: 'standards-evidence-1' }], 0, 'missing=true\n'],
    [[previous], 0, ''],
    [null, 1, ''],
  ]) {
    await writeFile(output, '');
    const result = spawnSync('bash', ['-e', '-c', lookup[1].replace(/^ {10}/gm, '')], {
      cwd: root,
      env: { ...fixture.env, GITHUB_RUN_ID: '17', GITHUB_RUN_ATTEMPT: '2', GITHUB_OUTPUT: output,
        GH_FIXTURE_ARTIFACTS: JSON.stringify(artifacts && { artifacts }) },
    });
    assert.equal(result.status, expectedStatus, result.stderr?.toString());
    assert.equal(await readFile(output, 'utf8'), expectedOutput);
  }
});

test('a recurring retrieval failure reopens its review issue once', async t => {
  const scan = await reconcile(t);
  const url = 'https://www.w3.org/TR/WCAG22/';
  const row = { url, status: 'unavailable', error: 'Timeout', locators: { '': ['semantics.keyboard'] } };
  const [{ body: initial }] = await scan('index', row);
  const issue = { number: 42, state: 'closed', user: scannerAuthor, body: initial.body };
  const [reopened, ...otherWrites] = await scan('index', row, [issue], '2');
  assert.deepEqual(otherWrites, []);
  assert.deepEqual(reopened.args, ['api', '--method', 'PATCH', 'repos/JFusco/accessibility-standards/issues/42', '--input', '-']);
  assert.equal(reopened.body.state, 'open');
  assert.match(reopened.body.body, /Retrieval error: Timeout/);
  assert.deepEqual(await scan('index', row, [{ ...issue, state: 'open', body: reopened.body.body }], '3'), []);
});

test('detailed scans enrich existing source issues and retain that detail on subsequent scans', async t => {
  const scan = await reconcile(t);
  const url = 'https://www.w3.org/TR/WCAG22/';
  const row = { url, status: 'changed', sha256: 'new-digest', baseline: 'old-digest', missing_anchors: [], locators: { '': ['semantics.keyboard'] } };
  const [{ body: initial }] = await scan('index', row);
  const issue = { number: 42, state: 'open', user: scannerAuthor, body: initial.body };
  const detailed = { ...row, locators: { ...row.locators, keyboard: ['semantics.keyboard'] } };
  const contributorIssue = { ...issue, number: 19, user: { type: 'User', login: 'contributor' } };
  const [created, ...extra] = await scan('full', detailed, [contributorIssue], '2');
  assert.deepEqual(extra, []);
  assert.deepEqual(created.args, ['api', '--method', 'POST', 'repos/JFusco/accessibility-standards/issues', '--input', '-']);
  const [update, ...otherWrites] = await scan('full', detailed, [contributorIssue, issue], '2');
  assert.deepEqual(otherWrites, []);
  assert.deepEqual(update.args, ['api', '--method', 'PATCH', 'repos/JFusco/accessibility-standards/issues/42', '--input', '-']);
  assert.ok(update.body.body.includes(`${url}#keyboard — semantics.keyboard`));
  const updated = { ...issue, body: update.body.body };
  assert.deepEqual(await scan('full', detailed, [updated], '3'), []);
  assert.deepEqual(await scan('index', row, [updated], '4'), []);
});

function textChanges(count, host = 'www.w3.org') {
  return Array.from({ length: count }, (_, index) => ({
    url: `https://${host}/source-${index}`, status: 'changed', baseline: 'old-digest',
    sha256: 'new-digest', missing_anchors: [], locators: { '': ['semantics.keyboard'] },
  }));
}

test('full scans batch new text changes by publisher while preserving individual alerts', async t => {
  const scan = await reconcile(t);
  const w3c = textChanges(57);
  const whatwg = textChanges(10, 'html.spec.whatwg.org');
  const exceptions = [
    { ...w3c[0], url: 'https://www.w3.org/unavailable', status: 'unavailable', error: 'Timeout' },
    { ...w3c[0], url: 'https://www.w3.org/missing', missing_anchors: ['removed'] },
    { ...w3c[0], url: 'https://www.w3.org/structural', structural_change: 'structure' },
    { ...w3c[0], url: 'https://www.w3.org/first', status: 'unreviewed', baseline: null },
  ];
  const [{ body: initial }] = await scan('full', w3c[0]);
  const known = { number: 42, state: 'open', user: scannerAuthor, body: initial.body };
  const [w3cBatch, whatwgBatch, ...individual] = await scan('full', [...w3c, ...whatwg, ...exceptions], [known], '2');
  assert.match(w3cBatch.body.title, /batch · www\.w3\.org$/);
  assert.match(whatwgBatch.body.title, /batch · html\.spec\.whatwg\.org$/);
  assert.equal((w3cBatch.body.body.match(/<!-- source-batch-row:/g) || []).length, 56);
  assert.doesNotMatch(w3cBatch.body.body, /<!-- official-source(?:-v2)?:/);
  assert.ok(w3cBatch.body.body.includes(`${w3c[1].url} ([Evidence](https://github.com/JFusco/accessibility-standards/actions/runs/2/artifacts/2))`));
  assert.deepEqual(individual.map(write => write.body.title.split(' · ')[1]), exceptions.map(row => row.url));
  assert.equal((await scan('full', whatwg.slice(0, 9))).length, 9);
  assert.equal((await scan('index', whatwg)).length, 10);
});

test('index scans recognize full-scan batch entries with broader locator coverage', async t => {
  const scan = await reconcile(t);
  const rows = textChanges(10);
  rows[0] = { ...rows[0], url: 'https://www.w3.org/TR/WCAG22/', locators: { '': ['a'], frag: ['a'] } };
  const [created, ...otherWrites] = await scan('full', rows);
  assert.deepEqual(otherWrites, []);
  assert.match(created.body.title, /batch · www\.w3\.org$/);
  const batch = { number: 42, state: 'open', user: scannerAuthor, body: created.body.body };
  const indexRow = { ...rows[0], locators: { '': ['a'] } };
  assert.deepEqual(await scan('index', indexRow, [batch], '2'), []);

  const expanded = { ...rows[0], locators: { ...rows[0].locators, added: ['a'] } };
  const [review, ...extra] = await scan('full', expanded, [batch], '3');
  assert.deepEqual(extra, []);
  assert.match(review.body.title, /Review official accessibility source · /);
  assert.ok(review.body.body.includes(`${expanded.url}#added — a`));
});

test('a whitespace-only individual source is rejected before issue writes', async t => {
  const fixture = await ghFixture(t);
  const scan = await reconcile(t, fixture);
  const rows = textChanges(10);
  await assert.rejects(scan('full', rows, [], '1', '   '), {
    status: 1,
    stderr: /^Error: Use full mode and specify the exact URL of a source that needs review$/m,
  });
  assert.deepEqual(await fixture.writes(), []);

  const [batch, ...otherWrites] = await scan('full', rows);
  assert.deepEqual(otherWrites, []);
  assert.match(batch.body.title, /batch · www\.w3\.org$/);
});

test('batch reruns retain original evidence and a reviewer can split one source', async t => {
  const scan = await reconcile(t);
  const rows = textChanges(10);
  const [{ body: first }] = await scan('full', rows);
  const batch = { number: 42, state: 'closed', user: scannerAuthor, body: first.body };
  assert.deepEqual(await scan('full', rows.toReversed(), [batch], '2'), []);
  const [changed, ...extra] = await scan('full', [
    ...rows.slice(1), { ...rows[0], sha256: 'another-digest' },
  ], [batch], '2');
  assert.deepEqual(extra, []);
  assert.match(changed.body.title, /source-0$/);

  const [split, ...others] = await scan('full', rows, [batch], '3', rows[0].url);
  assert.deepEqual(others, []);
  assert.match(split.body.title, /source-0$/);
  assert.match(split.body.body, /<!-- official-source:/);
  assert.ok(split.body.body.includes('"run":3,"attempt":1'));
  assert.deepEqual(await scan('full', rows, [batch, {
    number: 43, state: 'open', user: scannerAuthor, body: split.body.body,
  }], '4', rows[0].url), []);
});

test('notification failure directs recovery through the release notifier', async t => {
  const fixture = await ghFixture(t);
  const revision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
  const summary = spawnSync(process.execPath, ['scripts/release-notification-summary.cjs'], {
    cwd: root,
    encoding: 'utf8',
    env: { ...fixture.env, GITHUB_STEP_SUMMARY: join(fixture.directory, 'summary.md') },
  });
  assert.equal(summary.status, 1);
  assert.match(summary.stderr, new RegExp(`published revision ${revision}`));
  assert.match(summary.stderr, /GITHUB_REPOSITORY=JFusco\/accessibility-standards node scripts\/notify-pin-courier\.cjs/);
  assert.doesNotMatch(summary.stderr, /event_type=package-released/);

  execFileSync(process.execPath, ['scripts/notify-pin-courier.cjs'], { cwd: root, env: fixture.env });
  const { name, version } = JSON.parse(await readFile(packageFile, 'utf8'));
  assert.deepEqual(await fixture.writes(), [{
    args: ['api', '--method', 'POST', 'repos/JFusco/renovate-config/dispatches', '--input', '-'],
    body: releasePayload({ publisher: fixture.env.GITHUB_REPOSITORY, name, version, revision }),
  }]);
});

test('production source bytes are staged only with an explicit capture flag', async t => {
  const fixture = await ghFixture(t);
  const path = new URL('../../.github/workflows/standards-freshness.yml', import.meta.url);
  const source = await readFile(path, 'utf8');
  assert.match(source, /CAPTURE_ENABLED: \$\{\{ vars\.ACCESSIBILITY_SOURCE_CAPTURE_ENABLED \}\}/);
  const shell = source.match(/- name: Compare official documents and locators\n[\s\S]+?run: \|\n((?: {10}[^\n]*\n)+)/)[1].replace(/^ {10}/gm, '');
  for (const enabled of ['', 'false', 'true']) {
    const result = spawnSync('bash', ['-e', '-c', `python3() { echo "python $*"; }
node() { echo "node $*"; }
${shell}`], { cwd: root, encoding: 'utf8', env: { ...process.env, MODE: 'full', CAPTURE_ENABLED: enabled, RUNNER_TEMP: fixture.directory } });
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout.includes('--capture-output'), enabled === 'true');
    assert.equal(result.stdout.includes('node scripts/seal-source-capture.mjs'), enabled === 'true');
    assert.match(result.stdout, /--evidence-output/);
  }
});

test('a structural recurrence reopens its issue after the same bytes are accepted under a new observation', async t => {
  const scan = await reconcile(t);
  const url = 'https://www.w3.org/WAI/ARIA/apg/patterns/';
  const row = { url, status: 'current', baseline: 'text-digest', sha256: 'text-digest', missing_anchors: [],
    locators: { '': ['pattern.example'] }, structural_change: 'structure', reviewed_representation: 'same-baseline',
    reviewed_origin: { run: 40, attempt: 1, revision: 'a'.repeat(40) } };
  const [{ body: initial }] = await scan('full', row);
  const closed = { number: 71, state: 'closed', user: scannerAuthor, body: initial.body };
  assert.deepEqual(await scan('full', row, [closed], '2'), []);
  const repeated = { ...row, reviewed_origin: { ...row.reviewed_origin, run: 42 } };
  const [{ body: reopened }] = await scan('full', repeated, [closed], '3');
  assert.equal(reopened.state, 'open');
  assert.match(reopened.body, /Original scan evidence.*runs\/1/);
  assert.match(reopened.body, /Reviewed representation: same-baseline/);
  assert.match(reopened.body, /^Reviewed observation: 42\/1 at /m);
  assert.match(reopened.body, /Reviewed observation: 40\/1 at /);
  assert.deepEqual(await scan('full', repeated, [{ ...closed, state: 'open', body: reopened.body }], '4'), []);
});

test('Sigstore and semantic-release run on Node 26 while consumer checks stay on Node 24', async () => {
  const source = await readFile(workflow, 'utf8');
  const [before, after] = source.split('run: node node_modules/semantic-release/bin/semantic-release.js');
  const versions = text => Array.from(text.matchAll(/node-version: "([^"]+)"/g), match => match[1]);
  assert.deepEqual(versions(before), ['24.14.0', '26.15.1', '24.14.0', '26.15.1']);
  assert.equal(versions(after)[0], '24.14.0');
  assert.ok(before.indexOf('pnpm install --frozen-lockfile') > before.indexOf('24.14.0'));
  assert.ok(before.indexOf('pnpm install --frozen-lockfile') < before.indexOf('26.15.1'));
  assert.ok(before.indexOf('pnpm run verify:ci') > before.indexOf('26.15.1'));
  assert.ok(before.indexOf('pnpm run verify:ci') < before.lastIndexOf('24.14.0'));
  assert.ok(before.indexOf('node scripts/verify-packed-consumer.mjs') > before.lastIndexOf('24.14.0'));
  const releaseRuntime = before.lastIndexOf('26.15.1');
  assert.ok(before.indexOf('node scripts/verify-packed-consumer.mjs') < releaseRuntime);
  assert.ok(before.indexOf('coordinate.cjs admit') > releaseRuntime);
  const setup = before.slice(before.lastIndexOf('- name:', releaseRuntime), before.indexOf('- name:', releaseRuntime));
  assert.match(setup, /uses: actions\/setup-node@/);
  assert.doesNotMatch(setup, /\bif:/);
  assert.ok(before.includes("Publish, tag, changelog, and GitHub release\n        if: steps.admission.outputs.authorized == 'true'"));
  const confirm = after.indexOf('coordinate.cjs confirm');
  assert.ok(confirm >= 0 && confirm < after.indexOf('24.14.0'));
  assert.ok(after.includes("Restore the consumer runtime\n        if: always() && steps.admission.outputs.authorized == 'true'"));
});

test('loading the release coordinator at the consumer floor defers Sigstore', () => {
  execFileSync(process.execPath, ['-e', `
    require('./scripts/release/coordinate.cjs');
    require('node:assert/strict').equal(Boolean(require.cache[require.resolve('sigstore')]), false);
  `], { cwd: root });
});
