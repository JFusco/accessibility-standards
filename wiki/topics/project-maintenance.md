# Project maintenance

The Office operates project #11, reviews changes to official source documents, and owns dependency PR merges. GitHub Actions checks the sources and reports observations to issues. Pin Courier proposes dependency updates and release notifications prompt downstream scans. Reviewers compare the official locator and affected contracts before accepting a changed baseline. [Operating guide](../../OPERATING.md)

Use the issue-linked delivery flow, independent implementation review, current-head checks, and post-merge branch cleanup. [Repository instructions](../../AGENTS.md)

Graphify 0.9.105 maps maintained code. GitHub checks for changed inputs after merges and publishes updated artifacts through a map-only pull request after Quality, Commit message lint and Wiki integrity pass on the generated head. Native hooks provide local previews. [Graphify delivery](../journal/2026-11-29-project-code-graph.md)

The map refresh verifies the recorded source revision after rebuilding. [Freshness check](../journal/2026-11-29-verified-graphify-source.md)
