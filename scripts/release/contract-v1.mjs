import test from 'node:test';
import './successor-contract.mjs';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, rmSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { git, remoteTag, verifyPublication } from './publication.cjs';
import { admit, checkRange, confirm } from './coordinate.cjs';
import { report } from './report.cjs';
import { analyzeCommits } from '../semantic-release-analyzer.cjs';
import config from '../../.releaserc.cjs';

const branch = 'refs/heads/main';
const name = 'fixture';
const repository = 'JFusco/' + name;
const version = '1.0.0';
const ref = 'v' + version;
const pathname = '.github/workflows/release.yml';
const repo = 'https://github.com/' + repository;
const runUrl = repo + '/actions/runs/11/attempts/1';
const source = 'e'.repeat(40);
const commit = 'f'.repeat(40);

test('contract v1 only serializes main writers and preserves the release identity', () => {
  const load = file => readFileSync('.github/workflows/' + file + '.yml', 'utf8');
  const pkg = JSON.parse(readFileSync('package.json'));
  const writers = ['release'];
  if (pkg.name !== 'module-catalog') writers.push('wiki-sync-merge');
  if (pkg.name !== 'ui-design-brain') writers.push('graphify-refresh');
  for (const writer of writers) assert.match(load(writer),
    /concurrency:\s+group: npm-main-writers\s+cancel-in-progress: false\s+queue: max/);
  for (const check of ['quality', 'commitlint', 'wiki-check']) assert.doesNotMatch(load(check), /npm-main-writers/);
  const release = load('release');
  assert.ok(release.includes("github.repository == 'JFusco/" + pkg.name + "'"));
  assert.match(release, /contents: write\s+id-token: write/);
  assert.doesNotMatch(release, /NPM_TOKEN|NPM_BOOTSTRAP_TOKEN/);
  assert.match(release, /admission.outputs.authorized == 'true'\s+env:\s+GITHUB_TOKEN:/);
  assert.match(release, /if: always\(\)[^]*run: node scripts\/release\/report.cjs/);
  if (pkg.name === 'ui-design-brain') {
    assert.match(release, /workflow_run.conclusion == 'success'/);
    assert.match(release, /workflow_run.head_repository.full_name == github.repository/);
  }
});

test('real Git history covers competing feature and generated pushes, replay and interrupted publication', async t => {
  const cwd = process.cwd();
  const root = mkdtempSync(join(tmpdir(), 'npm-release-'));
  t.after(() => { process.chdir(cwd); rmSync(root, { recursive: true, force: true }); });
  const inherited = Object.entries(process.env).filter(([key]) => key.startsWith('GIT_'));
  for (const [key] of inherited) delete process.env[key];
  t.after(() => Object.assign(process.env, Object.fromEntries(inherited)));
  process.chdir(root);
  git('init', '--bare', '--initial-branch=main', 'remote');
  git('init', '--initial-branch=main', 'worker');
  process.chdir('worker');
  git('config', 'user.email', 'release@example.org');
  git('config', 'user.name', 'Fixture');
  git('config', 'commit.gpgsign', 'false');
  git('config', 'tag.gpgsign', 'false');
  git('config', 'core.hooksPath', '/dev/null');
  git('remote', 'add', 'origin', join(root, 'remote'));
  const save = (path, body, message) => {
    writeFileSync(path, body);
    git('add', path);
    git('commit', '-m', message);
    git('push', '--quiet', 'origin', 'main');
    return git('rev-parse', 'HEAD');
  };
  const publish = number => {
    const result = save('package.json', JSON.stringify({ name, version: number }), 'chore(release): ' + number);
    git('tag', '-a', 'v' + number, '-m', number);
    git('push', '--quiet', 'origin', '--tags');
    return result;
  };
  const verify = async ({ commit, version }) => {
    assert.equal(remoteTag('v' + version), commit);
    return { revision: git('rev-parse', commit + '^'), releaseCommit: commit, version };
  };
  const guard = sha => ({ repository, trigger: sha, tested: sha, ref: branch, event: 'push' });
  save('readme', 'init', 'feat: initial');
  publish(version);
  mkdirSync('wiki');
  for (const [index, next] of ['1.1.0', '1.2.0'].entries()) {
    const feature = save('feature' + index, 'ok', 'feat: eligible');
    const wiki = save('wiki/note', String(index), 'docs: generated [skip release]');
    checkRange(feature, wiki, true);
    assert.throws(() => checkRange(feature, wiki, false));
    const stale = async () => {
      git('checkout', '-q', '--detach', feature);
      await assert.rejects(admit(guard(feature), verify), /fresh eligible/);
      const queued = await admit(guard(feature), verify, ({ tip }) => ({ sha: tip, id: 456 }));
      assert.equal(queued.outcome, 'waiting');
      assert.equal(queued.successor.sha, wiki);
      await assert.rejects(admit(guard(feature), verify, () => ({ sha: feature })), /Coverage changed/);
      git('checkout', '-q', 'main');
    };
    if (index === 0) await stale();
    assert.equal((await admit(guard(wiki), verify)).outcome, 'authorized');
    if (index === 1) await stale();
    await assert.rejects(admit({ ...guard(wiki), ref: 'refs/heads/topic' }, verify), /trigger/);
    await assert.rejects(admit({ ...guard(wiki), tested: feature }, verify), /trigger/);
    const released = publish(next);
    const proof = await confirm({ repository, trigger: wiki, base: wiki, runUrl }, verify);
    assert.equal(proof.releaseCommit, released);
    for (const tested of [feature, wiki]) {
      git('checkout', '-q', '--detach', tested);
      const result = await admit(guard(tested), verify);
      assert.equal(result.outcome, 'superseded');
      assert.equal(result.prior.releaseCommit, released);
    }
    git('checkout', '-q', 'main');
  }
  const first = save('other', 'a', 'feat: first');
  save('other', 'b', 'feat: second');
  const map = save('other', 'a', 'chore: restore');
  assert.throws(() => checkRange(first, map, true), /non-wiki/);
  save('package.json', JSON.stringify({ name, version: '1.3.0' }), 'chore(release): partial');
  const partial = git('rev-parse', 'HEAD');
  for (let retry = 0; retry < 2; retry++) {
    await assert.rejects(admit(guard(partial), verify), /partial/);
  }
});

test('the existing analyzer records no-release and substantive ranges without changing version rules', async t => {
  const root = mkdtempSync(join(tmpdir(), 'analysis-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const file = join(root, 'analysis.json');
  const options = config.plugins.find(plugin => Array.isArray(plugin) && String(plugin[0]).includes('semantic-release-analyzer'))[1];
  const skip = 'docs: wiki [skip release]';
  for (const [messages, expected] of [
    [[skip], null],
    [['chore: regenerate map [skip release]', 'feat: new capability', skip], 'minor'],
    [['feat!: breaking\n\nBREAKING CHANGE: replace API'], 'major'],
  ]) {
    const result = await analyzeCommits(options, { env: { RELEASE_ANALYSIS: file }, cwd: process.cwd(),
      logger: { log() {} }, commits: messages.map(message => ({ message, hash: source })) });
    assert.equal(result ?? null, expected);
    assert.equal(JSON.parse(readFileSync(file)).release ?? null, expected);
  }
});

test('only a complete matching tag, GitHub Release, npm artifact and signed run constitute publication', async () => {
  const bytes = Buffer.from('packed');
  const digest = createHash('sha512').update(bytes).digest();
  const predicateType = 'https://slsa.dev/provenance/v1';
  const pkg = { name, version, gitHead: commit, dist: {
    tarball: 'https://registry.npmjs.org/fixture/-/fixture-1.0.0.tgz', integrity: 'sha512-' + digest.toString('base64') } };
  const statement = { predicateType, subject: [{ name: 'pkg:npm/fixture@1.0.0', digest: { sha512: digest.toString('hex') } }],
    predicate: { buildDefinition: { externalParameters: { workflow: { repository: repo, ref: branch, path: pathname } },
      resolvedDependencies: [{ uri: 'git+' + repo + '@' + branch, digest: { gitCommit: source } }] },
    runDetails: { metadata: { invocationId: runUrl } } } };
  const inputs = { repository, name, version, commit, runUrl, source };
  const providers = {
    tagHead: () => commit,
    release: () => ({ tagName: ref, isDraft: false, isPrerelease: false, url: repo + '/releases/tag/' + ref }),
    get: async (url, binary) => binary ? bytes : url.includes('/attestations/') ?
      { attestations: [{ predicateType, bundle: { dsseEnvelope: { payload: Buffer.from(JSON.stringify(statement)).toString('base64') } } }] } :
      { versions: { [version]: pkg }, 'dist-tags': { latest: version } },
    verifySignature: async () => ({ identity: { subjectAlternativeName: repo + '/' + pathname + '@' + branch,
      extensions: { issuer: 'https://token.actions.githubusercontent.com' } } }),
  };
  const proof = await verifyPublication(inputs, providers);
  assert.equal(proof.releaseCommit, commit);
  for (const extra of [{ tagHead: () => source }, { release: () => ({ isDraft: true }) },
    { get: async () => ({}) }, { verifySignature: async () => ({}) },
    { get: (url, binary) => binary ? Buffer.from('wrong') : providers.get(url) }]) {
    await assert.rejects(verifyPublication(inputs, { ...providers, ...extra }));
  }
  await assert.rejects(verifyPublication({ ...inputs, source: commit }, providers));
  await assert.rejects(verifyPublication({ ...inputs, runUrl: runUrl + '2' }, providers));
  const result = report({ NOTIFY_OUTCOME: 'failure' }, key => key === 'publication' ? proof : null);
  assert.equal(result.outcome, 'published');
  assert.equal(result.notification.dispatch, 'failure');
  assert.equal(report({}, () => null).outcome, 'failed-or-partial');
});
