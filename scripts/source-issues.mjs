import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { evidenceComparableBody, observationMarker, preserveOriginalScan, scanBinding, scanBindingLine } from './source-issue-evidence.mjs';

const { mode, documents } = JSON.parse(await readFile(process.argv[2], 'utf8'));
const repo = process.env.GITHUB_REPOSITORY;
const binding = scanBinding(process.env);
const individualSource = process.env.INDIVIDUAL_SOURCE;
const sourceUrl = individualSource?.trim();
const changed = documents.filter(row => row.status !== 'current' || row.structural_change);
const observations = individualSource ? changed.filter(row => row.url === sourceUrl) : changed;
if (individualSource && (!sourceUrl || mode !== 'full' || observations.length !== 1)) {
  throw new Error('Use full mode and specify the exact URL of a source that needs review');
}
const api = (args, payload) => execFileSync('gh', ['api', ...args, ...(payload ? ['--input', '-'] : [])], {
  input: payload && JSON.stringify(payload), encoding: 'utf8',
});
const issuePages = JSON.parse(api(['--paginate', '--slurp', `repos/${repo}/issues?state=all&per_page=100`]));
// This workflow creates tracking issues with the repository's GITHUB_TOKEN.
const issues = issuePages.flat().filter(issue => !issue.pull_request
  && issue.user?.type === 'Bot' && issue.user.login === 'github-actions[bot]');
const isTextChange = row => row.status === 'changed' && row.baseline &&
  !row.error && !row.structural_change && row.missing_anchors?.length === 0;
const individualIssue = row => issues.find(issue => issue.body?.includes(observationMarker(row)));

// Batch markers use their own namespace. Index scans cover a narrower locator scope.
const batchMarker = (row, scanMode) => {
  const identity = [row.url, row.baseline, row.sha256];
  if (scanMode === 'full') identity.push(row.locators);
  const hash = createHash('sha256').update(JSON.stringify(identity)).digest('hex');
  return scanMode === 'full' ? `<!-- source-batch-row:${hash} -->` : `<!-- source-batch-index-row:${hash} -->`;
};
const batched = new Set();
if (!individualSource) {
  const publishers = new Map();
  for (const row of observations.filter(isTextChange)) {
    if (individualIssue(row)) continue;
    const marker = batchMarker(row, 'full');
    const indexMarker = mode === 'full' ? null : batchMarker(row, 'index');
    if (issues.some(issue => issue.body?.includes(marker) || (indexMarker && issue.body?.includes(indexMarker)))) {
      batched.add(row);
    } else if (mode === 'full') {
      const publisher = new URL(row.url).hostname;
      if (!publishers.has(publisher)) publishers.set(publisher, []);
      publishers.get(publisher).push({ row, marker });
    }
  }
  for (const [publisher, entries] of publishers) {
    if (entries.length < 10) continue;
    const run = `https://github.com/${repo}/actions/runs/${binding.run}`;
    const evidence = `${run}/artifacts/${binding.artifact}`;
    const affectedPages = entries.map(({ row, marker }) => `- ${row.url} ([Evidence](${evidence}))
${marker}
${batchMarker(row, 'index')}`);
    const body = [
      '## Summary',
      `The full scan found text changes on ${entries.length} pages from ${publisher}.`,
      '## Affected pages',
      ...affectedPages,
      '## Review',
      'Compare the affected guidance against the archived observations. For a page requiring individual review, run Standards source freshness in full mode with its exact URL in Individual source URL. Record the outcome of the batch on this issue.',
      `[Scan run and evidence](${run}/attempts/${binding.attempt}).`,
      `<!-- source-batch-evidence:${JSON.stringify(binding)} -->`,
    ].join('\n\n');
    api(['--method', 'POST', `repos/${repo}/issues`], {
      title: `[Task] Review official accessibility source batch · ${publisher}`, body, labels: ['documentation'],
    });
    for (const { row } of entries) batched.add(row);
  }
}

for (const row of observations) {
  if (batched.has(row)) continue;
  const failure = row.status === 'unavailable';
  const marker = observationMarker(row);
  const status = row.status === 'current' ? 'changed' : row.status;
  const previous = individualIssue(row);
  const title = `[Task] ${failure ? 'Restore source retrieval' : 'Review official accessibility source'} · ${row.url}`;
  const locators = Object.entries(row.locators).map(([fragment, ids]) => `- ${row.url}${fragment ? '#' + fragment : ''} — ${ids.join(', ')}`).join('\n');
  const origin = row.reviewed_origin;
  const reviewedObservation = origin ? `Reviewed observation: ${origin.run}/${origin.attempt} at ${origin.revision}` : '';
  const body = `## Summary\n\n${status} observation for ${row.url}.\n\n## Context\n\nThe scan compares normalized document text with the last reviewed baseline.\n\n## Details\n\nReviewed digest: ${row.baseline ?? 'pending initial review'}\nObserved digest: ${row.sha256 ?? 'unavailable'}\nRetrieval error: ${row.error ?? 'none'}\nMissing anchors: ${row.missing_anchors?.join(', ') || 'none recorded'}${row.structural_change ? '\nStructural observation: ' + row.structural_change : ''}${row.reviewed_representation ? '\nReviewed representation: ' + row.reviewed_representation : ''}${reviewedObservation ? '\n' + reviewedObservation : ''}\n\n${locators}\n\n## Expected Outcome\n\n**Acceptance Criteria**\n\n- Inspect the official locator and affected records.\n- Record a verified change or no-impact decision before advancing the baseline. For a retrieval failure, verify recovery first.\n\n## Additional Notes\n\n[Scan evidence](https://github.com/${repo}/actions/runs/${process.env.GITHUB_RUN_ID}).\n\n${scanBindingLine(binding)}\n${marker}`;
  if (previous) {
    const issue = `repos/${repo}/issues/${previous.number}`;
    const priorDetails = previous.body.split('\n');
    const previousReviewedObservation = priorDetails.find(line => line.startsWith('Reviewed observation: '));
    const newStructuralBaseline = row.status === 'current' && row.structural_change && row.reviewed_representation
      && (!priorDetails.includes('Reviewed representation: ' + row.reviewed_representation)
        || reviewedObservation && previousReviewedObservation && reviewedObservation !== previousReviewedObservation);
    if ((failure || newStructuralBaseline) && previous.state === 'closed') {
      api(['--method', 'PATCH', issue], { state: 'open', body: preserveOriginalScan(body, previous.body) });
    } else if (previous.state === 'open' && (
      failure && !previous.body.includes(`\nRetrieval error: ${row.error}\n`) ||
      mode === 'full' && (evidenceComparableBody(previous.body) !== evidenceComparableBody(body) ||
        !previous.body.includes('<!-- source-evidence:')))) {
      api(['--method', 'PATCH', issue], { body: preserveOriginalScan(body, previous.body) });
    }
    continue;
  }
  api(['--method','POST',`repos/${repo}/issues`], { title, body, labels: ['documentation'] });
}
