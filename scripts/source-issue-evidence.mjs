import { createHash } from 'node:crypto';

const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

export function observationMarker(row) {
  const retrieval = row.status === 'unavailable';
  if (row.status === 'current' && row.structural_change) {
    return '<!-- official-source-v2:' + digest([row.url, row.sha256, row.structural_change]) + ' -->';
  }
  return '<!-- official-source:' +
    digest([row.url, retrieval ? 'retrieval' : row.sha256, retrieval ? [] : row.missing_anchors]) + ' -->';
}

export function scanBinding(environment) {
  const { GITHUB_RUN_ID, GITHUB_RUN_ATTEMPT, GITHUB_SHA, EVIDENCE_ARTIFACT_ID, EVIDENCE_ARTIFACT_DIGEST } = environment;
  const run = Number(GITHUB_RUN_ID);
  const attempt = Number(GITHUB_RUN_ATTEMPT);
  const artifact = Number(EVIDENCE_ARTIFACT_ID);
  const sha256 = EVIDENCE_ARTIFACT_DIGEST?.replace(/^sha256:/, '');
  if (![run, attempt, artifact].every(n => Number.isSafeInteger(n) && n > 0) ||
      !/^[a-f0-9]{40}$/.test(GITHUB_SHA || '') || !/^[a-f0-9]{64}$/.test(sha256 || '')) {
    throw new Error('The exact uploaded source evidence archive is required');
  }
  return { run, attempt, revision: GITHUB_SHA, artifact, sha256 };
}

const activeEvidence = /^<!-- source-evidence:(.+) -->$/m;
const originEvidence = /^<!-- original-source-evidence:(.+) -->$/m;
const scanLink = /^\[Scan evidence\]\(([^)]+)\)\.$/m;
const originalScanLink = /^\[Original scan evidence\]\(([^)]+)\)\.$/m;

export const scanBindingLine = binding => '<!-- source-evidence:' + JSON.stringify(binding) + ' -->';

const history = /^<!-- source-evidence-history:.+ -->$/;

export function preserveOriginalScan(body, previous) {
  const firstLink = originalScanLink.exec(previous) || scanLink.exec(previous);
  const firstBinding = originalScanLink.test(previous) ? originEvidence.exec(previous) : activeEvidence.exec(previous);
  const displacedLink = scanLink.exec(previous)?.[1];
  const displacedBinding = activeEvidence.exec(previous)?.[1];
  const prior = previous.split('\n').filter(line => history.test(line));
  if (displacedLink) {
    const details = previous.split('\n').filter(line => /^(?:Reviewed digest: |Observed digest: |Retrieval error: |Missing anchors: |Structural observation: |Reviewed representation: |Reviewed observation: |- https:\/\/)/.test(line));
    prior.push('<!-- source-evidence-history:' + JSON.stringify({
      link: displacedLink, binding: displacedBinding ? JSON.parse(displacedBinding) : null, details,
    }) + ' -->');
  }
  const original = [];
  if (firstLink) original.push('[Original scan evidence](' + firstLink[1] + ').');
  if (firstBinding) original.push('<!-- original-source-evidence:' + firstBinding[1] + ' -->');
  return body.replace(activeEvidence, match => [...original, ...prior, match].join('\n'));
}

export function evidenceComparableBody(body) {
  return body.split('\n').filter(line =>
    ![activeEvidence, originEvidence, scanLink, originalScanLink, history].some(pattern => pattern.test(line))
  ).join('\n');
}
