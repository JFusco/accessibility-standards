---
status: "implemented"
executed: true
evidence: ["scripts/release/coordinate.cjs and scripts/release/contract-v1.mjs"]
source_tool: "codex"
source: "JFusco/accessibility-standards/issues/194"
topics: ["project-maintenance"]
digest: "64d4c72cf3f449f56a0cc2fc9965d94f939f19ad512271355ed35c9d11c272f5"
---

# Coordinate npm releases with automated merges

1. Serialize release and wiki and Graphify merges while leaving required checks independent.
2. Verify the tested revision, previous release and package identity before semantic-release.
3. Check the release commit, Git tag, GitHub Release, registry integrity and signed provenance before notification.
4. Rehearse competing pushes and partial failures in disposable Git repositories. Verify the next authorized production release separately.
