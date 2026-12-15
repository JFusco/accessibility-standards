'use strict';

const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { verify } = require('sigstore');
const { waitForAttestation } = require('./wait-for-attestation.cjs');

const registry = 'https://registry.npmjs.org/';
const workflow = '.github/workflows/release.yml';
const branch = 'refs/heads/main';
const sha = /^[0-9a-f]{40}$/;
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', timeout: 60000 }).trimEnd();

function expect(condition, message) {
  if (!condition) throw new Error(message);
}

async function read(url, bytes = false, timeout = 20000) {
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(timeout) });
  if (!response.ok) {
    throw Object.assign(new Error('Read failed with HTTP ' + response.status + ' for ' + url), { status: response.status });
  }
  return bytes ? Buffer.from(await response.arrayBuffer()) : response.json();
}

function remoteTag(tag, run = git) {
  const ref = 'refs/tags/' + tag;
  const lines = run('ls-remote', '--exit-code', 'origin', ref, ref + '^{}').split('\n');
  const ids = new Map(lines.map(line => line.split('\t').reverse()));
  expect(sha.test(ids.get(ref)), 'Missing remote release tag');
  return ids.get(ref + '^{}') ?? ids.get(ref);
}

function releaseInfo(repository, tag) {
  return JSON.parse(execFileSync('gh', ['release', 'view', tag, '--repo', repository,
    '--json', 'tagName,isDraft,isPrerelease,url'], { encoding: 'utf8', timeout: 30000 }));
}

async function verifyPublication({ repository, name, version, commit, runUrl, source, attestationDeadline },
  { get = read, tagHead = remoteTag, release = releaseInfo, verifySignature = verify } = {}) {
  expect(/^[a-z0-9-]+$/.test(name) && repository === 'JFusco/' + name &&
    /^\d+\.\d+\.\d+$/.test(version) && sha.test(commit), 'Invalid release identity');
  const tag = 'v' + version;
  expect(tagHead(tag) === commit, 'Remote tag points to another revision');
  const info = release(repository, tag);
  expect(info.tagName === tag && info.isDraft === false && info.isPrerelease === false, 'GitHub Release incomplete');

  const index = await get(registry + name);
  const entry = index.versions?.[version];
  expect(entry?.name === name && entry.version === version && entry.gitHead === commit &&
    index['dist-tags']?.latest === version, 'npm version, latest or commit mismatch');
  const { tarball, integrity } = entry.dist;
  expect(tarball === registry + name + '/-/' + name + '-' + version + '.tgz', 'Unexpected tarball location');
  const hash = createHash('sha512').update(await get(tarball, true)).digest();
  expect(integrity === 'sha512-' + hash.toString('base64'), 'Tarball integrity mismatch');

  const provenance = registry + '-/npm/v1/attestations/' + name + '@' + version;
  const response = attestationDeadline === undefined
    ? await get(provenance)
    : await waitForAttestation(provenance, get, attestationDeadline);
  const attestations = response.attestations.filter(a =>
    a.predicateType === 'https://slsa.dev/provenance/v1');
  expect(attestations.length === 1, 'Missing or ambiguous npm provenance');
  const { bundle, predicateType } = attestations[0];
  const repoUrl = 'https://github.com/' + repository;
  const issuer = 'https://token.actions.githubusercontent.com';
  const identity = repoUrl + '/' + workflow + '@' + branch;
  const signer = await verifySignature(bundle, { certificateIssuer: issuer, certificateIdentityURI: identity });
  expect(signer.identity?.subjectAlternativeName === identity && signer.identity.extensions.issuer === issuer,
    'Unexpected provenance signer');
  const statement = JSON.parse(Buffer.from(bundle.dsseEnvelope.payload, 'base64').toString('utf8'));
  const { buildDefinition: build, runDetails } = statement.predicate;
  const config = build.externalParameters.workflow;
  const invocation = runDetails.metadata.invocationId;
  const revision = build.resolvedDependencies.find(x => x.uri === 'git+' + repoUrl + '@' + branch)?.digest.gitCommit;
  expect(statement.predicateType === predicateType && statement.subject.length === 1 &&
    statement.subject[0].name === 'pkg:npm/' + name + '@' + version &&
    statement.subject[0].digest.sha512 === hash.toString('hex'), 'Provenance subject mismatch');
  expect(config.repository === repoUrl && config.ref === branch && config.path === workflow &&
    invocation.startsWith(repoUrl + '/actions/runs/') && /^\d+\/attempts\/\d+$/.test(invocation.slice((repoUrl + '/actions/runs/').length)) &&
    sha.test(revision) && (!runUrl || invocation === runUrl) && (!source || revision === source),
  'Provenance workflow, run or source mismatch');
  return { version, releaseCommit: commit, release: info.url, integrity, provenance, invocation, revision };
}

module.exports = { git, sha, branch, workflow, expect, remoteTag, verifyPublication };
