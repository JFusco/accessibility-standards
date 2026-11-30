---
topics: [project-maintenance]
issue: 'https://github.com/jfusco/accessibility-standards/issues/58'
issues: ['https://github.com/jfusco/accessibility-standards/issues/58']
---
# Mark documentation-only deliveries with skip release

The release rules publish every conventional type, including `docs`, as at least a patch. Only the `[skip release]` marker, filtered in `scripts/release-commits.cjs`, keeps a documentation-only change from publishing a package version. The accepted adoption guide delivery used the marker in its PR title and squash commit and did not publish. [Adoption guide PR](https://github.com/JFusco/accessibility-standards/pull/30)

The convention now sits in the AGENTS.md delivery step that governs commit subjects and PR titles, and the operating guide describes the filter. A regression test shows that a `docs` subject without the marker releases a patch and the same subject with the marker produces no release. Documentation plus a test fit the evidence: the filter already exists and is tested for tooling and wiki titles, and no harness can tell whether a human-authored docs change should ship. [Repair issue](https://github.com/JFusco/accessibility-standards/issues/58)
