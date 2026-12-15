'use strict';

const fs = require('node:fs');
const { join } = require('node:path');
const { deadline } = require('./wait-for-attestation.cjs');
const { setTimeout: delay } = require('node:timers/promises');
const { git, sha, branch, expect, verifyPublication } = require('./publication.cjs');

function descendant(parent, child) {
  return git('merge-base', parent, child) === parent;
}

function checkRange(tested, base, allowWiki) {
  if (tested === base) return;
  expect(allowWiki && descendant(tested, base), 'Base differs from the tested revision');
  expect(git('rev-list', '--first-parent', base).split('\n').includes(tested),
    'Tested commit is not on the first-parent line');
  const changes = git('log', '--first-parent', '--diff-merges=first-parent', '--no-renames',
    '--format=', '--name-only', '-z', tested + '..' + base).split('\0').filter(Boolean);
  expect(changes.every(path => path.startsWith('wiki/') || path === 'scripts/graph/data/graph.json'),
    'Untested non-wiki changes on main');
}

function latest() {
  return git('ls-remote', '--exit-code', 'origin', branch).split('\t')[0];
}

function manifest(ref) {
  return JSON.parse(git('show', ref + ':package.json'));
}

async function admit({ repository, tested, trigger, event, ref, current }, verify = verifyPublication, findSuccessor) {
  const allowWiki = event === 'workflow_run';
  expect(sha.test(tested) && sha.test(trigger) && ref === branch &&
    (allowWiki || (['push', 'workflow_dispatch'].includes(event) && tested === trigger)),
  'Unexpected release trigger');
  const base = git('rev-parse', 'HEAD');
  checkRange(tested, base, allowWiki);
  git('diff', '--quiet', 'HEAD', '--');
  git('fetch', '--tags', 'origin', 'refs/heads/main:refs/remotes/origin/main');
  const tip = git('rev-parse', 'origin/main');
  expect(descendant(base, tip), 'main no longer descends from this checkout');
  const { name, version } = manifest(tip);
  expect(repository === 'JFusco/' + name, 'Package and repository disagree');
  const priorTag = 'v' + version;
  const stable = git('tag', '--sort=-v:refname').split('\n').find(t => /^v\d+\.\d+\.\d+$/.test(t));
  expect(stable === priorTag, 'Release tag and version on main disagree. Inspect partial publication');
  const commit = git('rev-parse', priorTag + '^{commit}');
  expect(descendant(commit, tip) && manifest(commit).version === version, 'Invalid release history');
  const prior = await verify({ repository, name, version, commit });
  checkRange(prior.revision, git('rev-parse', commit + '^'), allowWiki);
  expect(latest() === tip, 'main changed during verification. A fresh release run must cover this change');
  if (descendant(base, commit)) {
    return { priorTag, base, prior, outcome: 'superseded', reason: 'The verified release contains this revision' };
  }
  if (base !== tip) {
    expect(findSuccessor, 'Newer main needs a fresh eligible run. Check coverage before retrying');
    if (allowWiki) {
      const files = git('diff', '--no-renames', '--name-only', '-z', tip + '^', tip).split('\0').filter(Boolean);
      expect(files.some(path => !path.startsWith('wiki/') && path !== 'scripts/graph/data/graph.json'),
        'Wiki-only Quality cannot inherit a release obligation');
    }
    const successor = findSuccessor({ repository, tip, current, quality: allowWiki });
    expect(successor?.sha === tip && latest() === tip, 'Coverage changed during successor verification');
    return { base, prior, priorTag, successor, outcome: 'waiting',
      reason: 'Newer main has a verified queued Release. Check its publication within 15 minutes' };
  }
  if (allowWiki) checkRange(trigger, base, true);
  return { priorTag, base, prior, outcome: 'authorized' };
}

async function confirm({ repository, trigger, runUrl, base, allowWiki }, verify = verifyPublication, pause = delay) {
  const commit = git('rev-parse', 'HEAD');
  if (commit === base) {
    expect(latest() === base, 'main advanced. Verify coverage using a fresh run');
    return null;
  }
  expect(git('show', '-s', '--format=%P', commit) === base, 'Release commit does not extend the checked base');
  checkRange(trigger, base, allowWiki);
  const { name, version } = manifest(commit);
  const attestationDeadline = deadline();
  for (let attempt = 0; ; attempt++) {
    try {
      git('fetch', '--no-tags', 'origin', 'refs/heads/main:refs/remotes/origin/main');
      expect(descendant(commit, git('rev-parse', 'origin/main')), 'Release commit missing on main');
      return await verify({ repository, name, version, commit, runUrl, source: trigger, attestationDeadline });
    } catch (error) {
      if (error.pendingAttestation) {
        Object.assign(error.pendingAttestation, { version, commit });
        throw error;
      }
      if (attempt === 3) throw error;
      console.warn(error.message);
      await pause(5000 * 2 ** attempt);
    }
  }
}

async function main(env) {
  const repository = env.GITHUB_REPOSITORY;
  const trigger = env.GITHUB_SHA;
  const runUrl = 'https://github.com/' + repository + '/actions/runs/' + env.GITHUB_RUN_ID + '/attempts/' + env.GITHUB_RUN_ATTEMPT;
  const output = text => fs.appendFileSync(env.GITHUB_OUTPUT, text + '\n');
  const record = (key, value) => fs.writeFileSync(join(env.RUNNER_TEMP, key + '.json'), JSON.stringify(value));
  if (process.argv[2] === 'admit') {
    const { successor } = require('./successor.cjs');
    const result = await admit({ repository, tested: env.TESTED_SHA, trigger,
      event: env.GITHUB_EVENT_NAME, ref: env.GITHUB_REF, current: env.GITHUB_RUN_ID }, verifyPublication, successor);
    record('admission', result);
    output('authorized=' + (result.outcome === 'authorized'));
    return;
  }
  const base = env.BEFORE_SHA;
  const proof = await confirm({ repository, trigger, runUrl, base, allowWiki: env.GITHUB_EVENT_NAME === 'workflow_run' })
    .catch(error => {
      if (error.pendingAttestation) record('pending-attestation', error.pendingAttestation);
      throw error;
    });
  if (proof) {
    record('publication', proof);
    output('published=true');
  } else {
    const analysis = JSON.parse(fs.readFileSync(join(env.RUNNER_TEMP, 'analysis.json'), 'utf8'));
    expect(!analysis.release && analysis.head === base, 'No evidence of a completed no-release decision');
    record('no-release', analysis);
  }
}

if (require.main === module) main(process.env).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});

module.exports = { admit, checkRange, confirm };
