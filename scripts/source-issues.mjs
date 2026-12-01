import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { evidenceComparableBody, observationMarker, preserveOriginalScan, scanBinding, scanBindingLine } from './source-issue-evidence.mjs';

const { mode, documents } = JSON.parse(await readFile(process.argv[2], 'utf8'));
const repo = process.env.GITHUB_REPOSITORY;
const binding = scanBinding(process.env);
const api = (args, payload) => execFileSync('gh', ['api', ...args, ...(payload ? ['--input', '-'] : [])], {
  input: payload && JSON.stringify(payload), encoding: 'utf8',
});
const pages = JSON.parse(api(['--paginate', '--slurp', `repos/${repo}/issues?state=all&per_page=100`]));
// This workflow creates tracking issues with the repository's GITHUB_TOKEN.
const issues = pages.flat().filter(issue => !issue.pull_request
  && issue.user?.type === 'Bot' && issue.user.login === 'github-actions[bot]');
for (const row of documents.filter(row => row.status !== 'current' || row.structural_change)) {
  const failure = row.status === 'unavailable';
  const marker = observationMarker(row);
  const status = row.status === 'current' ? 'changed' : row.status;
  const previous = issues.find(issue => issue.body?.includes(marker));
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
