# Project maintenance

The Office operates project #11, reviews changes to official source documents, and owns dependency PR merges. GitHub Actions checks the sources and reports observations to issues. Pin Courier proposes dependency updates and release notifications prompt downstream scans. Reviewers compare the official locator and affected contracts before accepting a changed baseline. An APG index decision compares the index links with the coverage manifest and its record IDs; linked pages keep separate baselines. Documentation-only deliveries carry `[skip release]` in their commit subjects and PR title so they do not publish a package version. [Operating guide](../../OPERATING.md) · [Index review check](../journal/2026-11-30-apg-index-review-check.md) · [Documentation release marker](../journal/2026-11-30-documentation-skip-release.md)

Use the issue-linked delivery flow, independent implementation review, current-head checks, and post-merge branch cleanup. [Repository instructions](../../AGENTS.md)

A substantive change, whether planned or not, includes its dated journal entry and affected topic update in the first candidate sent to review. The PR describes those wiki records accurately. [Wiki mechanics](../MECHANICS.md) · [Unplanned change records](../journal/2026-12-10-substantive-change-wiki-records.md)

Graphify 0.9.105 maps maintained code. GitHub checks for changed inputs after merges and publishes updated artifacts through a map-only pull request after Quality, Commit message lint and Wiki integrity pass on the generated head. [Graphify delivery](../journal/2026-11-29-project-code-graph.md) · [Superseded preview policy](../journal/2026-11-30-graphify-preview-scope.md)

The map refresh verifies the recorded source revision after rebuilding. [Freshness check](../journal/2026-11-29-verified-graphify-source.md)

Source comparisons bind the accepted and observed editions to the official URL, locator, contract coverage and original scan attempt. The evidence archive contains lookup metadata and hashes. An unavailable historical edition leaves the reviewed digest in place. [Passage evidence decision](../journal/2026-12-01-source-passage-evidence.md)

Development and CI use the Corepack pin in package.json for pnpm 12.26.0. [Toolchain upgrade](../journal/2026-12-03-pnpm-12.md)

The exact UI Design Brain pin and its catalog binding contract move together through an issue-linked review. Pin Courier leaves this package to that route. [Adapter pin verification](../journal/2026-12-04-ui-design-brain-pin.md)

The December 4 and December 9 HTML Standard reviews confirmed the hidden and inert passages against both archived editions. [HTML Standard index review](../journal/2026-12-04-review-html-standard-index.md) · [December 9 review](../journal/2026-12-11-review-html-standard.md)

Full scans group large sets of new text-only observations from one publisher. Reviewers can request individual review for an affected page using the freshness workflow. [Source issue batching](../journal/2026-12-05-source-issue-batching.md)

## Coordinating npm publication

The [release workflow](../../.github/workflows/release.yml) uses trusted publishing for `accessibility-standards` from main. Its `npm-main-writers` queue also covers wiki and Graphify merges. The queue is bounded, so check canceled runs and confirm that a later successful run covers each eligible commit. Push and manual publication both require the current main revision.

Read the `npm-release-v1` record in the job log. For a missing record, partial publication or uncovered revision, the maintainer checks the run and rereads main, the version tag, GitHub Release, npm metadata, tarball and provenance within 15 minutes. Confirm the tag and npm commit agree and that the signed run covers the intended changes. Leave publication paused if evidence conflicts. Do not force a push, move a tag or request a speculative version. If publication succeeded and the Renovate dispatch failed, verify delivery before recovering only the missed notification.

To roll back, pause automatic merges, let in-flight operations settle and reconcile their effects before reverting the coordination change. Keep published releases intact. See the [implementation record](../journal/2026-12-14-coordinate-npm-releases.md).

When main advances before publication, a stale job may return `waiting` only after identifying one pending Release for the new commit and rereading its identity. The job relinquishes its queue slot immediately. Follow the recorded run within 15 minutes and verify the package or analyzer decision. A cancellation or missing successor reopens the original release obligation.

npm can expose a package before its signed attestation reaches every registry reader. During post-publication verification, an HTTP 404 for that exact attestation now triggers bounded reads. Checks pause for 5, 10 and 20 seconds and then at most 30 seconds until the ten-minute deadline. Other errors keep their existing handling. A timeout records the observed commit, version and missing URL. Verify the original signature and digest before any notification recovery. Never republish to recover a missing proof. See the [implementation record](../journal/2026-12-14-wait-for-npm-provenance.md).

- 2026-12-21 — Use repository access for discovery, spread the scheduled sweeps and verify the outcome of a failed merge without repeating it. [Journal](../journal/2026-12-21-wiki-merge-recovery.md)

## Shared code map

GitHub publishes the six shared Graphify files through a checked pull request.
Keep local previews isolated so ordinary Git operations leave the map clean.
See the [Graphify skill](../../.agents/skills/graphify/SKILL.md) and the
[publishing decision](../journal/2026-12-24-graphify-publishing.md).

## Route reviews to the accepted evidence

The [root guide](../../AGENTS.md) keeps standards and policy with their owners. The [evidence guide](../../sources/AGENTS.md) explains which observation supports a baseline change. Installed instructions remain a separate consumer contract.

[Decision and verification](../journal/2027-01-01-instruction-boundaries.md)
