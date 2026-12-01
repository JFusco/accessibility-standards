# Graph Report - accessibility-standards  (2026-12-01)

## Corpus Check
- 55 files · ~29,509 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 532 nodes · 1337 edges · 15 communities (14 shown, 1 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 152 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7e0e5c12`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- sync.mjs
- common.cjs
- on-merge-sync.cjs
- publish-refresh.cjs
- validate.mjs
- audit-plan-candidates.cjs
- routing.cjs
- viewer.js
- source-scan.py
- reconcile-merges.cjs
- semantic-release-notes.cjs
- source-issues.mjs
- serve-graph.cjs
- validate_pr_body.cjs
- routing.js

## God Nodes (most connected - your core abstractions)
1. `repoRoot()` - 26 edges
2. `reconcile()` - 23 edges
3. `validateStandards()` - 21 edges
4. `projection()` - 20 edges
5. `buildArtifacts()` - 19 edges
6. `collect()` - 19 edges
7. `slash()` - 18 edges
8. `git()` - 17 edges
9. `digest()` - 15 edges
10. `discover()` - 15 edges

## Surprising Connections (you probably didn't know these)
- `buildDistribution()` --calls--> `validateStandards()`  [EXTRACTED]
  lib/build.mjs → lib/validate.mjs
- `resolveUiPatterns()` --calls--> `resolveUiPatternBindings()`  [EXTRACTED]
  lib/ui-design-brain.mjs → lib/compile-applicability.mjs
- `buildArtifacts()` --calls--> `compileApplicability()`  [EXTRACTED]
  lib/render.mjs → lib/compile-applicability.mjs
- `uiDesignBrainBindingDigest()` --calls--> `digest()`  [EXTRACTED]
  lib/provenance.mjs → lib/digest.mjs
- `artifactDigestMap()` --calls--> `digest()`  [EXTRACTED]
  lib/render.mjs → lib/digest.mjs

## Import Cycles
- None detected.

## Communities (15 total, 1 thin omitted)

### Community 0 - "sync.mjs"
Cohesion: 0.07
Nodes (65): [command, ...args], buildDistribution(), buildProjectionManifest(), guidance, initConsumer(), resolveContract(), buildLaneCoverage(), canonicalize() (+57 more)

### Community 1 - "common.cjs"
Cohesion: 0.06
Nodes (72): fs, main(), parse(), path, archive(), cell(), ensureIndex(), fromArgs() (+64 more)

### Community 2 - "on-merge-sync.cjs"
Cohesion: 0.09
Nodes (49): fs, main(), path, { spawnSync }, ensureInside(), hasSymlinkComponent(), slugify(), fieldSpan() (+41 more)

### Community 3 - "publish-refresh.cjs"
Cohesion: 0.07
Nodes (30): git(), readReleaseCommits(), { spawnSync }, validateReleaseCommit(), validateReleaseCommits(), changedPaths(), { execFileSync }, files (+22 more)

### Community 4 - "validate.mjs"
Cohesion: 0.12
Nodes (42): assertExactKeys(), assertObservedValueType(), assertValueType(), compileApplicability(), evaluate(), FACT_TYPES, isRecord(), OPS (+34 more)

### Community 5 - "audit-plan-candidates.cjs"
Cohesion: 0.10
Nodes (43): audit(), branchIssueNumbers(), classify(), distinctiveTitleWords(), { execFileSync }, extractPaths(), findPrForMergeSubject(), fmtCommit() (+35 more)

### Community 6 - "routing.cjs"
Cohesion: 0.15
Nodes (23): adjacency(), edgeCost(), edgeKey(), edgeType(), EVIDENCE_TYPE_PRIORITY, formatBytes(), formatGithubRef(), formatRoute() (+15 more)

### Community 7 - "viewer.js"
Cohesion: 0.19
Nodes (25): addMetaLink(), addMetaRow(), addRelationship(), applyView(), buildIndexes(), buildLegend(), buildModel(), buildRenderer() (+17 more)

### Community 8 - "source-scan.py"
Cohesion: 0.09
Nodes (18): apg_page_url(), describe(), DocumentText, index_links(), sha(), apg_coverage(), edition_for(), fetch_html() (+10 more)

### Community 9 - "reconcile-merges.cjs"
Cohesion: 0.13
Nodes (17): require, root, remoteSlug(), collectPulls(), copyWikiForDryRun(), { execFileSync }, flattenPages(), fs (+9 more)

### Community 10 - "semantic-release-notes.cjs"
Cohesion: 0.25
Nodes (9): filterReleaseCommits(), analyzeCommits(), classify(), clean(), compareText(), generateNotes(), GROUPS, plural() (+1 more)

### Community 11 - "source-issues.mjs"
Cohesion: 0.15
Nodes (10): digest(), evidenceComparableBody(), observationMarker(), preserveOriginalScan(), scanBinding(), scanBindingLine(), binding, issues (+2 more)

### Community 12 - "serve-graph.cjs"
Cohesion: 0.22
Nodes (9): createServer(), fs, http, listen(), attempt(), main(), path, resolveRequest() (+1 more)

### Community 13 - "validate_pr_body.cjs"
Cohesion: 0.36
Nodes (10): closesFence(), fenceMarker(), fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections() (+2 more)

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `repoRoot()` connect `common.cjs` to `reconcile-merges.cjs`, `on-merge-sync.cjs`, `serve-graph.cjs`, `audit-plan-candidates.cjs`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `sync.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.06594399277326106 - nodes in this community are weakly interconnected._
- **Why does `validateStandards()` connect `validate.mjs` to `sync.mjs`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `common.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.05962059620596206 - nodes in this community are weakly interconnected._
- **Why does `buildArtifacts()` connect `sync.mjs` to `validate.mjs`?**
  _High betweenness centrality (0.017) - this node is a cross-community bridge._
- **Should `on-merge-sync.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.09427609427609428 - nodes in this community are weakly interconnected._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.07171717171717172 - nodes in this community are weakly interconnected._