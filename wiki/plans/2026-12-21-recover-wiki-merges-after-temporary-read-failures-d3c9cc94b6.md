---
status: "implemented"
executed: true
evidence: ["scripts/wiki/lib/merge-reads.cjs"]
source_tool: "codex"
source: "wiki-merge-recovery.md"
topics: ["project-maintenance"]
digest: "d3c9cc94b61fb95eca876d4832d94259c999d2e763ffc11c9328e7b2fd55a10d"
---

# Recover wiki merges after temporary read failures

Concurrent hourly sweeps failed at discovery during GitHub outages and shared user throttling.

Use repository access for discovery, spread the scheduled sweeps and verify the outcome of a failed merge without repeating it.
