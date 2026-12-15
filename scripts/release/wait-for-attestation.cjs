'use strict';

const { performance } = require('node:perf_hooks');
const { setTimeout: delay } = require('node:timers/promises');

const now = () => performance.now();
const deadline = () => now() + 10 * 60 * 1000;

// Only the post-publish reader gets a deadline. Never repeat the publish or
// notification commands while npm's attestation endpoint catches up.
async function waitForAttestation(url, get, until, { clock = now, sleep = delay } = {}) {
  let pause = 5000;
  let reads = 0;
  while (clock() < until) {
    const remaining = Math.floor(until - clock());
    if (remaining <= 0) break;
    reads++;
    try {
      const result = await get(url, false, Math.min(20000, remaining));
      if (clock() >= until) break;
      return result;
    } catch (error) {
      if (clock() >= until && error.name === 'TimeoutError') break;
      if (error.status !== 404) throw error;
      const duration = Math.min(pause, until - clock());
      if (duration <= 0) break;
      console.warn('npm attestation pending (HTTP 404). Rechecking in ' + duration + ' ms');
      await sleep(duration);
      pause = Math.min(30000, pause * 2);
    }
  }
  throw Object.assign(new Error('npm attestation verification deadline expired for ' + url), {
    pendingAttestation: { url, reads },
  });
}

module.exports = { deadline, waitForAttestation };
