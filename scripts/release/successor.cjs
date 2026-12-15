'use strict';

const { execFileSync } = require('node:child_process');
const { expect, sha, workflow } = require('./publication.cjs');

function read(path) {
  return JSON.parse(execFileSync('gh', ['api', path], { encoding: 'utf8', timeout: 20000 }));
}

function eligible(run, repository, tip, path, event) {
  return run.repository?.full_name === repository && run.head_repository?.full_name === repository &&
    run.head_branch === 'main' && run.head_sha === tip && run.path === path && run.event === event &&
    Number.isSafeInteger(run.id) && run.id > 0 && Number.isSafeInteger(run.run_attempt) && run.run_attempt > 0 &&
    run.html_url === 'https://github.com/' + repository + '/actions/runs/' + run.id;
}

// A queued successor cannot start until this writer releases the queue. Read its
// identity twice, then yield immediately without treating a pending run as shipped.
function successor({ repository, tip, current, quality }, get = read, now = Date.now()) {
  expect(sha.test(tip) && /^JFusco\/[a-z0-9-]+$/.test(repository) && /^\d+$/.test(current),
    'Invalid release run identity');
  const api = 'repos/' + repository + '/actions/';
  const event = quality ? 'workflow_run' : 'push';
  const list = (file, event) => {
    const page = get(api + 'workflows/' + file + '/runs?branch=main&event=' + event + '&head_sha=' + tip + '&per_page=100');
    expect(page.total_count === page.workflow_runs.length, 'Incomplete successor read');
    return page.workflow_runs;
  };
  const matches = run => eligible(run, repository, tip, workflow, event) &&
    String(run.id) !== String(current) && run.conclusion === null && ['pending', 'queued'].includes(run.status);
  const pending = list('release.yml', event).filter(matches);
  expect(pending.length === 1, 'No unique pending Release for the new main revision');
  const [candidate] = pending;
  let qualityUrl = null;
  if (quality) {
    const runs = list('quality.yml', 'push').filter(q =>
      eligible(q, repository, tip, '.github/workflows/quality.yml', 'push') &&
      q.conclusion === 'success' && q.status === 'completed' &&
      candidate.display_title === 'Release Quality ' + q.id + '.' + q.run_attempt + ' ' + tip);
    expect(runs.length === 1, 'Successor lacks a matching successful Quality push');
    qualityUrl = runs[0].html_url;
  }
  const live = get(api + 'runs/' + candidate.id);
  expect(matches(live) && live.id === candidate.id && live.run_attempt === candidate.run_attempt &&
    live.display_title === candidate.display_title, 'Successor changed while checking the queue');
  return { id: live.id, attempt: live.run_attempt, url: live.html_url, sha: tip, qualityUrl,
    owner: 'maintainer', recheckAt: new Date(now + 15 * 60000).toISOString() };
}

module.exports = { successor };
