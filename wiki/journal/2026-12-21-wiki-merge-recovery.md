---
date: 2026-12-21
issue: 'https://github.com/jfusco/accessibility-standards/issues/228'
topics: [project-maintenance]
plans: [2026-12-21-recover-wiki-merges-after-temporary-read-failures-d3c9cc94b6.md]
issues: ['https://github.com/jfusco/accessibility-standards/issues/228']
---
# Recover wiki merges after temporary read failures

Concurrent hourly sweeps failed at discovery during GitHub outages and shared user throttling.

Use repository access for discovery, spread the scheduled sweeps and verify the outcome of a failed merge without repeating it.

See `scripts/wiki/lib/merge-reads.cjs` and the [plan](../plans/2026-12-21-recover-wiki-merges-after-temporary-read-failures-d3c9cc94b6.md).

The hourly run moves to minute 33. The workflow token reads pull requests, issues and Actions alongside repository contents. Bot identity and writes retain the existing token. All three offline tests passed with `node --test scripts/wiki/lib/merge-reads.test.cjs`. Two cover discovery and retry limits. The third calls the merger and verifies that it sends one merge request in each case, then reads back a completed merge, a changed base or a genuine failure. The standard test command runs this suite in CI.
