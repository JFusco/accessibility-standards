# Graph Report - accessibility-standards  (2026-11-30)

## Corpus Check
- 52 files · ~27,460 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 500 nodes · 1260 edges · 15 communities (14 shown, 1 thin omitted)
- Extraction: 88% EXTRACTED · 12% INFERRED · 0% AMBIGUOUS · INFERRED: 152 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0cb59175`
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
- serve-graph.cjs
- validate_pr_body.cjs
- registry-readiness.cjs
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
Nodes (62): [command, ...args], buildDistribution(), buildProjectionManifest(), guidance, initConsumer(), resolveContract(), buildLaneCoverage(), canonicalize() (+54 more)

### Community 1 - "common.cjs"
Cohesion: 0.05
Nodes (81): fs, main(), parse(), path, archive(), cell(), ensureIndex(), fromArgs() (+73 more)

### Community 2 - "on-merge-sync.cjs"
Cohesion: 0.14
Nodes (33): slugify(), fieldSpan(), keyPattern(), list(), parseListLiteral(), quote(), render(), scalar() (+25 more)

### Community 3 - "publish-refresh.cjs"
Cohesion: 0.06
Nodes (33): git(), readReleaseCommits(), { spawnSync }, validateReleaseCommit(), validateReleaseCommits(), changedPaths(), { execFileSync }, files (+25 more)

### Community 4 - "validate.mjs"
Cohesion: 0.12
Nodes (42): assertExactKeys(), assertObservedValueType(), assertValueType(), compileApplicability(), evaluate(), FACT_TYPES, isRecord(), OPS (+34 more)

### Community 5 - "audit-plan-candidates.cjs"
Cohesion: 0.10
Nodes (43): audit(), branchIssueNumbers(), classify(), distinctiveTitleWords(), { execFileSync }, extractPaths(), findPrForMergeSubject(), fmtCommit() (+35 more)

### Community 6 - "routing.cjs"
Cohesion: 0.11
Nodes (30): fs, main(), path, { spawnSync }, frontmatterProblems(), adjacency(), edgeCost(), edgeKey() (+22 more)

### Community 7 - "viewer.js"
Cohesion: 0.19
Nodes (25): addMetaLink(), addMetaRow(), addRelationship(), applyView(), buildIndexes(), buildLegend(), buildModel(), buildRenderer() (+17 more)

### Community 8 - "source-scan.py"
Cohesion: 0.12
Nodes (6): DocumentText, inventory(), main(), observe(), official(), Redirect

### Community 9 - "reconcile-merges.cjs"
Cohesion: 0.13
Nodes (17): require, root, remoteSlug(), collectPulls(), copyWikiForDryRun(), { execFileSync }, flattenPages(), fs (+9 more)

### Community 10 - "semantic-release-notes.cjs"
Cohesion: 0.25
Nodes (9): filterReleaseCommits(), analyzeCommits(), classify(), clean(), compareText(), generateNotes(), GROUPS, plural() (+1 more)

### Community 12 - "serve-graph.cjs"
Cohesion: 0.22
Nodes (9): createServer(), fs, http, listen(), attempt(), main(), path, resolveRequest() (+1 more)

### Community 13 - "validate_pr_body.cjs"
Cohesion: 0.36
Nodes (10): closesFence(), fenceMarker(), fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections() (+2 more)

### Community 14 - "registry-readiness.cjs"
Cohesion: 0.67
Nodes (3): fs, main(), waitForRegistry()

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `repoRoot()` connect `common.cjs` to `on-merge-sync.cjs`, `audit-plan-candidates.cjs`, `routing.cjs`, `reconcile-merges.cjs`, `serve-graph.cjs`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `sync.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.06978253813696851 - nodes in this community are weakly interconnected._
- **Why does `validateStandards()` connect `validate.mjs` to `sync.mjs`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._
- **Should `common.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.053763440860215055 - nodes in this community are weakly interconnected._
- **Why does `buildArtifacts()` connect `sync.mjs` to `validate.mjs`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **Should `on-merge-sync.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.14444444444444443 - nodes in this community are weakly interconnected._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.058823529411764705 - nodes in this community are weakly interconnected._