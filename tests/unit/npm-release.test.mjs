import assert from 'node:assert/strict';
import '../../scripts/release/attestation-contract.mjs';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import '../../scripts/release/contract-v1.mjs';

// Contract v1 is shared with cms-field-vocabulary. Change this digest only after
// checking all four publishers. Workflow ownership and trigger differences live in the contract.
const content = readFileSync(new URL('../../scripts/release/contract-v1.mjs', import.meta.url));
const successorCases = readFileSync(new URL('../../scripts/release/successor-contract.mjs', import.meta.url));
assert.equal(createHash('sha256').update(content).update(successorCases).digest('hex'),
  'df7f2b5e6f66801f3ceada3b9bdc50df3ece4c463323b520a33c7cfc6f6993a4');

const attestationCases = readFileSync(new URL('../../scripts/release/attestation-contract.mjs', import.meta.url));
assert.equal(createHash('sha256').update(attestationCases).digest('hex'),
  'ed8235cc3019f13c854858c37f6ee1c7b9be6bfd1002a9a0749790dff420709e');
