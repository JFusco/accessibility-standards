'use strict';

const { existsSync, readFileSync, appendFileSync } = require('node:fs');
const { execFileSync } = require('node:child_process');
const { join } = require('node:path');

function report(env, read, now = new Date()) {
  const admission = read('admission');
  const published = read('publication');
  const analysis = read('no-release');
  const pending = read('pending-attestation');
  const prior = admission?.outcome === 'superseded' ? admission.prior : null;
  const proof = published ?? prior;
  const successor = admission?.outcome === 'waiting' ? admission.successor : null;
  const wiki = env.SUBSTANTIVE === 'false';
  const outcome = published ? 'published' : prior ? 'superseded' :
    successor ? 'waiting' : analysis ? 'no-release' : wiki ? 'wiki-only' : 'failed-or-partial';
  const reason = published ? 'Verified GitHub, npm and signed provenance' : (prior || successor) ? admission.reason :
    analysis ? 'No eligible release in ' + analysis.commits + ' analyzed commits' :
      wiki ? 'This wiki-only trigger covers no prior release obligation' :
        pending ? 'Maintainer must reread npm provenance within 15 minutes. Do not republish or notify without proof' :
        'Maintainer must inspect the failed step and reread main, tags, GitHub and npm within 15 minutes. Do not republish';
  const repository = env.GITHUB_REPOSITORY;
  const run = env.GITHUB_RUN_ID;
  const attempt = env.GITHUB_RUN_ATTEMPT;
  const url = 'https://github.com/' + repository + '/actions/runs/' + run + '/attempts/' + attempt;
  return {
    repository, workflow: '.github/workflows/release.yml', run, attempt, triggerSha: env.GITHUB_SHA,
    testedSha: env.TESTED_SHA ?? null, baseSha: admission?.base ?? env.BEFORE_SHA ?? null,
    priorTag: admission?.priorTag ?? null, releaseCommit: proof?.releaseCommit ?? null,
    version: proof?.version ?? null, outcome, reason, jobStatus: env.JOB_STATUS,
    notification: { token: env.TOKEN_OUTCOME, dispatch: env.NOTIFY_OUTCOME },
    evidence: { url, successor, pendingAttestation: pending ?? null, proof: proof ?? null, registry: env.REGISTRY_OUTCOME, observedHead: env.HEAD_SHA ?? null },
    started: env.STARTED ?? null, completed: now.toISOString(),
  };
}

if (require.main === module) {
  const env = process.env;
  try {
    env.HEAD_SHA = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  } catch { /* A failed checkout has no head. */ }
  const result = report(env, key => {
    const path = join(env.RUNNER_TEMP, key + '.json');
    return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : null;
  });
  const line = 'npm-release-v1 ' + JSON.stringify(result);
  console.log(line);
  appendFileSync(env.GITHUB_STEP_SUMMARY, '\n~~~json\n' + JSON.stringify(result, null, 2) + '\n~~~\n');
  if (result.outcome === 'failed-or-partial') process.exitCode = 1;
}

module.exports = { report };
