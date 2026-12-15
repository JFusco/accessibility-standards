import test from 'node:test';
import assert from 'node:assert/strict';
import { successor } from './successor.cjs';
import { report } from './report.cjs';

test('only a unique, confirmed pending release can own the newer main commit', () => {
  const repository = 'JFusco/fixture';
  const tip = 'a'.repeat(40);
  const params = { repository, tip, current: '123', quality: false };
  const run = {
    repository: { full_name: repository }, head_repository: { full_name: repository },
    head_sha: tip, head_branch: 'main', id: 456, run_attempt: 1, status: 'pending', conclusion: null,
    html_url: 'https://github.com/JFusco/fixture/actions/runs/456', event: 'push', path: '.github/workflows/release.yml',
  };
  const lookup = (runs, live = run, quality = []) => path => {
    if (!path.includes('workflows/')) return live;
    const rows = path.includes('quality.yml') ? quality : runs;
    return { total_count: rows.length, workflow_runs: rows };
  };
  const next = successor(params, lookup([run]), 0);
  const data = report({}, key => key === 'admission' ? { successor: next, outcome: 'waiting' } : null);
  assert.equal(data.outcome, 'waiting');
  assert.equal(data.version, null);
  assert.equal(data.evidence.proof, null);
  assert.equal(next.url, run.html_url);
  assert.equal(next.recheckAt, '1970-01-01T00:15:00.000Z');
  assert.throws(() => successor(params, lookup([])));
  assert.throws(() => successor(params, lookup([run, run])));
  assert.throws(() => successor(params, () => { throw Error('permission denied'); }), /permission denied/);
  for (const change of [{ status: 'completed', conclusion: 'cancelled' }, { status: 'in_progress' },
    { event: 'workflow_dispatch' }, { head_sha: 'b'.repeat(40) }, { head_branch: 'topic' },
    { path: 'other.yml' }, { head_repository: { full_name: 'elsewhere' } }, { run_attempt: 2 }]) {
    assert.throws(() => successor(params, lookup([run], { ...run, ...change })));
  }
  const quality = { ...run, path: '.github/workflows/quality.yml', status: 'completed', conclusion: 'success',
    id: 789, html_url: 'https://github.com/JFusco/fixture/actions/runs/789' };
  const candidate = { ...run, event: 'workflow_run', display_title: 'Release Quality 789.1 ' + tip };
  const find = item => successor({ ...params, quality: true }, lookup([candidate], candidate, [item]));
  assert.equal(find(quality).qualityUrl, quality.html_url);
  assert.throws(() => find({ ...quality, conclusion: 'failure' }));
  assert.throws(() => find({ ...quality, run_attempt: 2 }));
  assert.throws(() => find({ ...quality, event: 'pull_request' }));
});
