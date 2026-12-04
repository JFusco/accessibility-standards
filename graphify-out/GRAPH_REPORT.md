# Graph Report - accessibility-standards  (2026-12-04)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 535 nodes · 1348 edges · 17 communities (16 shown, 1 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 152 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7ee381b7`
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
- plans.cjs
- reconcile-merges.cjs
- semantic-release-notes.cjs
- reconcile-merges.cjs
- serve-graph.cjs
- validate_pr_body.cjs
- serve-graph.cjs
- routing.js
- routing.js

## God Nodes (most connected - your core abstractions)
1. `repoRoot()` - 26 edges
2. `reconcile()` - 23 edges
3. `validateStandards()` - 21 edges
4. `projection()` - 20 edges
5. `collect()` - 19 edges
6. `buildArtifacts()` - 19 edges
7. `slash()` - 18 edges
8. `git()` - 17 edges
9. `digest()` - 15 edges
10. `discover()` - 15 edges

## Surprising Connections (you probably didn't know these)
- `archive()` --calls--> `walk()`  [EXTRACTED]
  scripts/wiki/archive-plan.cjs → scripts/wiki/lib/common.cjs
- `fromArgs()` --calls--> `cleanCursor()`  [EXTRACTED]
  scripts/wiki/archive-plan.cjs → scripts/wiki/lib/plans.cjs
- `validateArchiveInput()` --calls--> `render()`  [EXTRACTED]
  scripts/wiki/archive-plan.cjs → scripts/wiki/lib/frontmatter.cjs
- `main()` --calls--> `atomicWrite()`  [EXTRACTED]
  scripts/wiki/audit-plan-candidates.cjs → scripts/wiki/lib/common.cjs
- `main()` --calls--> `atomicWrite()`  [EXTRACTED]
  scripts/wiki/discover-plans.cjs → scripts/wiki/lib/common.cjs

## Import Cycles
- None detected.

## Communities (17 total, 1 thin omitted)

### Community 0 - "sync.mjs"
Cohesion: 0.07
Nodes (60): fs, main(), parse(), path, archive(), cell(), ensureIndex(), fromArgs() (+52 more)

### Community 1 - "common.cjs"
Cohesion: 0.09
Nodes (51): buildDistribution(), buildProjectionManifest(), buildLaneCoverage(), canonicalize(), digest(), stable(), byId(), profileContractDigest() (+43 more)

### Community 2 - "on-merge-sync.cjs"
Cohesion: 0.09
Nodes (47): fs, main(), path, { spawnSync }, fieldSpan(), frontmatterProblems(), keyPattern(), list() (+39 more)

### Community 3 - "publish-refresh.cjs"
Cohesion: 0.08
Nodes (19): verify_retained_root(), apg_page_url(), describe(), DocumentText, index_links(), sha(), apg_coverage(), edition_for() (+11 more)

### Community 4 - "validate.mjs"
Cohesion: 0.12
Nodes (42): assertExactKeys(), assertObservedValueType(), assertValueType(), compileApplicability(), evaluate(), FACT_TYPES, isRecord(), OPS (+34 more)

### Community 5 - "audit-plan-candidates.cjs"
Cohesion: 0.07
Nodes (30): git(), readReleaseCommits(), { spawnSync }, validateReleaseCommit(), validateReleaseCommits(), changedPaths(), { execFileSync }, files (+22 more)

### Community 6 - "routing.cjs"
Cohesion: 0.11
Nodes (35): audit(), branchIssueNumbers(), classify(), distinctiveTitleWords(), { execFileSync }, extractPaths(), findPrForMergeSubject(), fmtCommit() (+27 more)

### Community 7 - "viewer.js"
Cohesion: 0.10
Nodes (16): [command, ...args], guidance, initConsumer(), resolveContract(), filesUnder(), loadSchemas(), loadStandards(), packageRoot (+8 more)

### Community 8 - "plans.cjs"
Cohesion: 0.14
Nodes (23): fs, main(), parse(), path, walk(), association(), auditedDigests(), candidate() (+15 more)

### Community 9 - "reconcile-merges.cjs"
Cohesion: 0.19
Nodes (25): addMetaLink(), addMetaRow(), addRelationship(), applyView(), buildIndexes(), buildLegend(), buildModel(), buildRenderer() (+17 more)

### Community 10 - "semantic-release-notes.cjs"
Cohesion: 0.17
Nodes (22): adjacency(), edgeCost(), edgeKey(), edgeType(), EVIDENCE_TYPE_PRIORITY, formatGithubRef(), fs, githubRefText() (+14 more)

### Community 11 - "reconcile-merges.cjs"
Cohesion: 0.21
Nodes (15): remoteSlug(), collectPulls(), copyWikiForDryRun(), { execFileSync }, flattenPages(), fs, githubRequest(), isWikiBotPull() (+7 more)

### Community 12 - "serve-graph.cjs"
Cohesion: 0.28
Nodes (9): filterReleaseCommits(), analyzeCommits(), classify(), clean(), compareText(), generateNotes(), GROUPS, plural() (+1 more)

### Community 13 - "validate_pr_body.cjs"
Cohesion: 0.23
Nodes (10): digest(), evidenceComparableBody(), observationMarker(), preserveOriginalScan(), scanBinding(), scanBindingLine(), binding, issues (+2 more)

### Community 14 - "serve-graph.cjs"
Cohesion: 0.22
Nodes (9): createServer(), fs, http, listen(), attempt(), main(), path, resolveRequest() (+1 more)

### Community 15 - "routing.js"
Cohesion: 0.36
Nodes (10): closesFence(), fenceMarker(), fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections() (+2 more)

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `repoRoot()` connect `sync.mjs` to `on-merge-sync.cjs`, `routing.cjs`, `plans.cjs`, `reconcile-merges.cjs`, `serve-graph.cjs`?**
  _High betweenness centrality (0.025) - this node is a cross-community bridge._
- **Should `sync.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.07462686567164178 - nodes in this community are weakly interconnected._
- **Why does `validateStandards()` connect `validate.mjs` to `common.cjs`, `viewer.js`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `common.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.09134906231094979 - nodes in this community are weakly interconnected._
- **Why does `buildArtifacts()` connect `common.cjs` to `validate.mjs`, `viewer.js`?**
  _High betweenness centrality (0.016) - this node is a cross-community bridge._
- **Should `on-merge-sync.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.09288824383164006 - nodes in this community are weakly interconnected._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.08313725490196078 - nodes in this community are weakly interconnected._