import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import '../../scripts/release/contract-v1.mjs';

// Contract v1 is shared with cms-field-vocabulary. Change this digest only after
// checking all four publishers. Workflow ownership and trigger differences live in the contract.
const content = readFileSync(new URL('../../scripts/release/contract-v1.mjs', import.meta.url));
assert.equal(createHash('sha256').update(content).digest('hex'),
  '404bb89453733e2e4ce89f58979107a19615cb9a1bc3ac30f01039e0750b2612');
