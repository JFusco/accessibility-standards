import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { isMapInput, mapOnly } = require('../../scripts/graphify/map-files.cjs');
const { refreshNeeded, rebuildMap } = require('../../scripts/graphify/refresh.cjs');

test('refresh follows mapped source and skips a merged map', () => {
  const source = 'a'.repeat(40);
  const head = 'b'.repeat(40);
  const changes = path => (_, args) => args[0] === 'diff' ? path + '\0' : '';
  assert.equal(refreshNeeded(source, head, changes('lib/index.mjs')), true);
  assert.equal(refreshNeeded(source, head, changes('graphify-out/graph.html')), false);
  assert.equal(isMapInput('scripts/wiki/graph/viewer/vendor/sigma.js'), false);
  assert.equal(mapOnly(['graphify-out/graph.html', 'lib/index.mjs']), false);
});

const { branch, title, body, isRefreshPR } = require('../../scripts/graphify/refresh-pr.cjs');
const { mergeCheckState } = require('../../scripts/graphify/refresh-checks.cjs');
const { publish } = require('../../scripts/graphify/publish-refresh.cjs');
const checks = [['Quality', 'quality'], ['Commit message lint', 'commitlint'], ['Wiki integrity', 'check']]
  .map(([workflowName, name]) => ({ workflowName, name, status: 'COMPLETED', conclusion: 'SUCCESS' }));
const base = 'a'.repeat(40);
const head = 'b'.repeat(40);

test('map publication waits for each required check and every pending extra check', () => {
  assert.equal(mergeCheckState([]), 'pending');
  assert.equal(mergeCheckState(checks), 'passed');
  assert.equal(mergeCheckState([{ ...checks[0], conclusion: 'FAILURE' }, ...checks.slice(1)]), 'failed');
  assert.equal(mergeCheckState([...checks, { name: 'extra', status: 'IN_PROGRESS' }]), 'pending');
});

test('only the canonical map-only PR qualifies for the generated body', () => {
  const repository = { full_name: 'JFusco/accessibility-standards' };
  const event = { repository, pull_request: {
    user: { id: 486049, login: 'JFusco' }, base: { ref: 'main', sha: base },
    head: { repo: repository, ref: branch, sha: head }, title, body,
  } };
  assert.equal(isRefreshPR(event, () => ['graphify-out/graph.json']), true);
  assert.equal(isRefreshPR(event, () => ['lib/index.mjs']), false);
  event.pull_request.head.ref = 'another-branch';
  assert.equal(isRefreshPR(event, () => ['graphify-out/graph.json']), false);
});

test('publish merges only the generated head', async () => {
  const merges = [];
  async function exercise(observedHead) {
    const commits = [base, head];
    return publish({
      git: command => command === 'rev-parse' ? commits.shift() : '',
      paths: range => range === 'HEAD' ? ['graphify-out/graph.html'] : [],
      gh: (...args) => {
        if (args[1] === 'list') return '[{"number":42,"isCrossRepository":false}]';
        if (args[1] === 'merge') { merges.push(args); return ''; }
        assert.equal(args[1], 'view');
        return JSON.stringify({ state: 'OPEN', headRefOid: observedHead, headRefName: branch,
          baseRefName: 'main', isCrossRepository: false, title, body, statusCheckRollup: checks });
      },
    });
  }
  await assert.rejects(exercise(base), /no longer matches/);
  assert.deepEqual(merges, []);
  await exercise(head);
  assert.deepEqual(merges, [['pr', 'merge', '42', '--merge', '--match-head-commit', head]]);
});

test('refresh records verified source even if the native update keeps the old topology', () => {
  const commands = [];
  const run = (_, args) => commands.push(args);
  rebuildMap('current', () => 'current', run);
  assert.deepEqual(commands, [['update', '.', '--force']]);
  commands.length = 0;
  rebuildMap('current', () => 'previous', run);
  assert.deepEqual(commands, [
    ['update', '.', '--force'],
    ['extract', '.', '--code-only', '--force'],
    ['cluster-only', '.', '--no-label'],
  ]);
});
