import assert from 'node:assert/strict';
import test from 'node:test';
import {
  evidenceComparableBody, observationMarker, preserveOriginalScan, scanBinding, scanBindingLine,
} from '../../scripts/source-issue-evidence.mjs';

const environment = {
  GITHUB_RUN_ID: '17', GITHUB_RUN_ATTEMPT: '1', GITHUB_SHA: 'a'.repeat(40),
  EVIDENCE_ARTIFACT_ID: '44', EVIDENCE_ARTIFACT_DIGEST: 'sha256:' + 'b'.repeat(64),
};

function body(env, scope) {
  return `[Scan evidence](https://github.com/JFusco/accessibility-standards/actions/runs/${env.GITHUB_RUN_ID}).\n`
    + scope + '\n' + scanBindingLine(scanBinding(env));
}

test('full coverage from a rerun retains the original artifact and uses the new exact attempt', () => {
  const index = body(environment, 'Index scope');
  const second = { ...environment, GITHUB_RUN_ATTEMPT: '2', EVIDENCE_ARTIFACT_ID: '45', EVIDENCE_ARTIFACT_DIGEST: 'c'.repeat(64) };
  const full = body(second, 'Full scope');
  const updated = preserveOriginalScan(full, index);
  assert.ok(updated.includes('[Original scan evidence](https://github.com/JFusco/accessibility-standards/actions/runs/17).'));
  assert.ok(updated.includes('original-source-evidence:' + JSON.stringify(scanBinding(environment))));
  assert.ok(updated.includes(scanBindingLine(scanBinding(second))));
  assert.equal(evidenceComparableBody(updated), evidenceComparableBody(full));
  assert.notEqual(evidenceComparableBody(updated), evidenceComparableBody(index));
  assert.equal(evidenceComparableBody(body({ ...second, GITHUB_RUN_ID: '18' }, 'Full scope')), evidenceComparableBody(updated));
});

test('structural-only findings use a stable marker outside the legacy reader', () => {
  const row = { url: 'https://www.w3.org/TR/example/', status: 'current', sha256: 'e'.repeat(64), missing_anchors: [],
    structural_change: 'f'.repeat(64) };
  const marker = observationMarker(row);
  assert.match(marker, /official-source-v2:/);
  assert.doesNotMatch(marker, /^<!-- official-source:[a-f0-9]{64} -->$/);
  assert.equal(observationMarker({ ...row }), marker);
  assert.notEqual(observationMarker({ ...row, structural_change: 'a'.repeat(64) }), marker);
  assert.match(observationMarker({ ...row, status: 'changed' }), /^<!-- official-source:[a-f0-9]{64} -->$/);
});

test('three enrichments preserve an unbound legacy original and keep each later attempt with its own scope', () => {
  const original = '[Scan evidence](https://github.com/JFusco/accessibility-standards/actions/runs/16).';
  const middle = preserveOriginalScan(body(environment, '- https://www.w3.org/TR/example/#first — example.first'), original);
  const latest = { ...environment, GITHUB_RUN_ID: '18', EVIDENCE_ARTIFACT_ID: '45' };
  const final = preserveOriginalScan(body(latest, '- https://www.w3.org/TR/example/#second — example.second'), middle);
  assert.match(final, /Original scan evidence.*runs\/16/);
  assert.doesNotMatch(final, /original-source-evidence:/);
  assert.ok(final.includes(JSON.stringify(scanBinding(environment))));
  assert.ok(final.includes('example.first'));
  assert.ok(final.includes(scanBindingLine(scanBinding(latest))));
});
