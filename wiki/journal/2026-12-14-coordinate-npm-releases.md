---
topics: [project-maintenance]
plans: [2026-12-14-coordinate-npm-releases-with-automated-merges-64d4c72cf3.md]
issue: 'https://github.com/JFusco/accessibility-standards/issues/194'
---
# Coordinate npm releases with automated merges

An automated merge can move main while semantic-release is preparing a commit. The release job now shares a queue with wiki and Graphify merges. The checks these mergers wait for run outside the queue. Human merges and other external writes still require a final revision check.

The release scripts verify the previous publication before authorizing a new one. An interrupted push keeps its original failure. The release report records publication separately from notification. Disposable Git and provider fixtures exercise competing pushes, missing tags, replay and an invalid package digest. The next authorized release supplies live evidence.

See the [release procedure](../topics/project-maintenance.md) and [implementation plan](../plans/2026-12-14-coordinate-npm-releases-with-automated-merges-64d4c72cf3.md).
