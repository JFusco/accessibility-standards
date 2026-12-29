import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);
const releaseConfig = require('../../.releaserc.cjs');
const { analyzeCommits } = require('../../scripts/semantic-release-analyzer.cjs');

const logger = { log() {} };
const analyzer = releaseConfig.plugins.find(
  entry => Array.isArray(entry) && entry[0].endsWith('semantic-release-analyzer.cjs'),
);


test('analyzes a conventional breaking header as a major release', async () => {
  assert.ok(analyzer, 'commit analyzer configuration is present');
  const [, options] = analyzer;
  const releaseType = await analyzeCommits(options, {
    commits: [{ message: 'feat(standards)!: revise authority contract' }],
    logger,
  });

  assert.equal(releaseType, 'major');
});

test('tooling commits do not publish the package', async () => {
  const [, options] = analyzer;
  const releaseType = await analyzeCommits(options, {
    commits: [{ message: 'chore(deps): [skip release] update dependencies' }],
    logger,
  });
  assert.equal(releaseType, null);
});

test('wiki maintenance PR titles suppress a release when used as squash commit messages', async () => {
  const [, options] = analyzer;
  for (const [name, count] of [['wiki-sync', 2], ['wiki-issue-sync', 1]]) {
    const workflow = await readFile(new URL(`../../.github/workflows/${name}.yml`, import.meta.url), 'utf8');
    const titles = [...workflow.matchAll(/\btitle=(['"])(docs\(wiki\): [^\n]+?)\1/g)];
    assert.equal(titles.length, count);
    for (const [, , title] of titles) {
      const message = title.replace('$PR_NUMBER', '42');
      assert.equal(await analyzeCommits(options, { commits: [{ message }], logger }), null, message);
    }
  }
});

test('documentation-only deliveries publish only without the skip-release marker', async () => {
  const [, options] = analyzer;
  const subject = 'docs(consumer): document adoption';
  assert.equal(await analyzeCommits(options, { commits: [{ message: subject }], logger }), 'patch');
  assert.equal(
    await analyzeCommits(options, { commits: [{ message: `${subject} [skip release]` }], logger }),
    null,
  );
});

test('only a breaking footer in column one raises a fix to major', async () => {
  // Exercise the parser directly. Release preflight separately rejects breaking bodies.
  for (const [indent, expected] of [['', 'major'], [' ', 'patch']]) {
    const message = `fix(api): change format\n\n${indent}BREAKING CHANGE: prior format removed`;
    const release = await analyzeCommits(analyzer[1], {
      cwd: process.cwd(), env: {}, logger: { log() {} },
      commits: [{ message, hash: 'a'.repeat(40) }],
    });
    assert.equal(release, expected, JSON.stringify(message));
  }
});

test('the release host uses the project GitHub plugin and rejects a different repository', async () => {
  const entry = require.resolve('@semantic-release/github');
  const configured = releaseConfig.plugins.filter(plugin => plugin[0] === entry);
  assert.equal(configured.length, 1, 'resolve the project pin before semantic-release searches its bundled plugins');
  const [[plugin, settings]] = configured;
  const { verifyConditions } = await import(pathToFileURL(plugin).href);
  const repositoryUrl = 'https://github.com/example/fixture.git';
  const context = {
    cwd: process.cwd(),
    env: { GITHUB_TOKEN: 'offline-fixture', GITHUB_ACTION: 'ci' },
    logger: { log() {}, error() {} },
    options: { repositoryUrl, dryRun: true },
  };
  const requests = [];
  const verify = cloneUrl => verifyConditions({ ...settings }, context, {
    Octokit: class {
      async request(route, { owner, repo }) {
        requests.push([route, owner, repo]);
        return { data: { clone_url: cloneUrl, permissions: { push: true } } };
      }
    },
  });

  await verify(repositoryUrl);
  await assert.rejects(verify('https://github.com/example/other.git'), error =>
    error.errors?.some(item => item.code === 'EMISMATCHGITHUBURL'),
  );
  const expected = ['GET /repos/{owner}/{repo}', 'example', 'fixture'];
  assert.deepEqual(requests, [expected, expected]);
});

async function npmPlugin() {
  const entry = require.resolve('@semantic-release/npm');
  const configured = releaseConfig.plugins.filter(plugin => plugin[0] === entry);
  assert.equal(configured.length, 1, 'resolve the project npm plugin before the bundled copy');
  const [[plugin, settings]] = configured;
  assert.equal(settings.npmPublish, true);
  const { verifyConditions } = await import(pathToFileURL(plugin).href);
  // Exercise manifest checks without verifying credentials or publishing.
  return pkgRoot => verifyConditions(
    { ...settings, pkgRoot, npmPublish: false },
    { cwd: fileURLToPath(new URL('../..', import.meta.url)), env: {}, options: {}, logger: { log() {} } },
  );
}

test('the project npm plugin accepts the package manifest offline', async () => {
  const verify = await npmPlugin();
  await verify('.');
});

test('the project npm plugin rejects a missing package manifest', async () => {
  const verify = await npmPlugin();
  await assert.rejects(
    verify('nonexistent-package-root'),
    error => error.errors?.some(item => item.code === 'ENOPKG'),
  );
});
