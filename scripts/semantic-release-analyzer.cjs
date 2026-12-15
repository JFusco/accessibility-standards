'use strict';

const { filterReleaseCommits } = require('./release-commits.cjs');

async function analyzeCommits(pluginConfig, context) {
  const official = await import('@semantic-release/commit-analyzer');
  const release = await official.analyzeCommits(pluginConfig, {
    ...context,
    commits: filterReleaseCommits(context.commits),
  });
  const file = context.env?.RELEASE_ANALYSIS;
  if (file) {
    const head = require('node:child_process').execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    require('node:fs').writeFileSync(file, JSON.stringify({ head, release, commits: context.commits.length }));
  }
  return release;
}

module.exports = { analyzeCommits };
