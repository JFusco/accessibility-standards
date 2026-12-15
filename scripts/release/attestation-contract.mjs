import assert from 'node:assert/strict';
import test from 'node:test';
import { waitForAttestation } from './wait-for-attestation.cjs';
import { report } from './report.cjs';

const url = 'https://registry.npmjs.org/-/npm/v1/attestations/example@1.0.1';
const missing = () => { throw Object.assign(new Error('pending'), { status: 404 }); };

function timer() {
  let elapsed = 0;
  const pauses = [];
  return { pauses, clock: () => elapsed, sleep: ms => { pauses.push(ms); elapsed += ms; } };
}

test('a delayed npm attestation is read beyond the previous retry window', async () => {
  const time = timer();
  let calls = 0;
  const get = (target, binary, timeout) => {
    assert.equal(target, url);
    assert.equal(binary, false);
    assert.equal(timeout, 20000);
    if (++calls <= 4) missing();
    return { attestations: ['available'] };
  };
  const result = await waitForAttestation(url, get, 600000, time);
  assert.deepEqual(result.attestations, ['available']);
  assert.deepEqual(time.pauses, [5000, 10000, 20000, 30000]);
  assert.equal(calls, 5);
});

test('persistent 404 and late responses preserve missing proof and never claim a version', async () => {
  const time = timer();
  let count = 0;
  let pending;
  await assert.rejects(waitForAttestation(url, (_url, _bytes, timeout) => {
    count++;
    assert.ok(timeout > 0 && timeout <= 20000 && timeout + time.clock() <= 600000);
    missing();
  }, 600000, time), error => {
    pending = error.pendingAttestation;
    return Boolean(pending);
  });
  assert.equal(time.clock(), 600000);
  assert.ok(Math.max(...time.pauses) <= 30000);
  assert.deepEqual(pending, { url, reads: count });
  const record = report({}, key => key === 'pending-attestation' ? pending : null);
  assert.equal(record.outcome, 'failed-or-partial');
  assert.equal(record.version, null);
  assert.equal(record.evidence.proof, null);
  assert.equal(record.evidence.pendingAttestation.url, url);
  const late = timer();
  await assert.rejects(waitForAttestation(url, () => {
    late.sleep(101);
    return { attestations: ['too late'] };
  }, 100, late), /deadline expired/);
});

test('a deadline-limited request timeout preserves pending evidence at a fractional deadline', async () => {
  let elapsed = 580000.75;
  const until = 600000.25;
  await assert.rejects(waitForAttestation(url, (target, _bytes, timeout) => {
    assert.equal(target, url);
    assert.equal(timeout, 19999);
    elapsed += timeout;
    throw new DOMException('request timed out', 'TimeoutError');
  }, until, { clock: () => elapsed }), { pendingAttestation: { url, reads: 1 } });
  assert.equal(elapsed, 599999.75);
});

test('an ordinary 20-second request timeout propagates without backoff', async () => {
  const time = timer();
  const error = new DOMException('request timed out', 'TimeoutError');
  await assert.rejects(waitForAttestation(url, (_target, _bytes, timeout) => {
    assert.equal(timeout, 20000);
    throw error;
  }, 600000, time), rejected => rejected === error);
  assert.deepEqual(time.pauses, []);
});

test('other failures never enter the extended attestation wait', async () => {
  for (const status of [401, 403, 500, undefined]) {
    const time = timer();
    const error = Object.assign(new Error('read failed'), { status });
    await assert.rejects(waitForAttestation(url, () => { throw error; }, 600000, time), error);
    assert.deepEqual(time.pauses, []);
  }
});
