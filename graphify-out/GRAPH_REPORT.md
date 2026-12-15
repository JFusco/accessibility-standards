# Graph Report - accessibility-standards  (2026-12-15)

## Corpus Check
- 65 files · ~36,168 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 625 nodes · 1543 edges · 18 communities (17 shown, 1 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 177 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `c4f61d8e`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- contract-v1.mjs
- common.cjs
- on-merge-sync.cjs
- publish-refresh.cjs
- validate.mjs
- audit-plan-candidates.cjs
- routing.cjs
- serve-graph.cjs
- common.cjs
- reconcile-merges.cjs
- semantic-release-notes.cjs
- reconcile-merges.cjs
- serve-graph.cjs
- source-issues.mjs
- merge-wiki-sync.cjs
- routing.js
- routing.js
- registry-readiness.cjs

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
- `buildDistribution()` --calls--> `loadStandards()`  [EXTRACTED]
  lib/build.mjs → lib/load.mjs
- `buildDistribution()` --calls--> `validateStandards()`  [EXTRACTED]
  lib/build.mjs → lib/validate.mjs
- `buildArtifacts()` --calls--> `compileApplicability()`  [EXTRACTED]
  lib/render.mjs → lib/compile-applicability.mjs
- `uiDesignBrainBindingDigest()` --calls--> `digest()`  [EXTRACTED]
  lib/provenance.mjs → lib/digest.mjs
- `artifactDigestMap()` --calls--> `digest()`  [EXTRACTED]
  lib/render.mjs → lib/digest.mjs

## Import Cycles
- None detected.

## Communities (18 total, 1 thin omitted)

### Community 0 - "contract-v1.mjs"
Cohesion: 0.07
Nodes (34): commit, source, admit(), checkRange(), confirm(), descendant(), fs, { join } (+26 more)

### Community 1 - "common.cjs"
Cohesion: 0.09
Nodes (51): buildDistribution(), buildProjectionManifest(), buildLaneCoverage(), canonicalize(), digest(), stable(), byId(), profileContractDigest() (+43 more)

### Community 2 - "on-merge-sync.cjs"
Cohesion: 0.10
Nodes (42): substantive(), fieldSpan(), keyPattern(), list(), parseListLiteral(), quote(), render(), scalar() (+34 more)

### Community 3 - "publish-refresh.cjs"
Cohesion: 0.08
Nodes (19): verify_retained_root(), apg_page_url(), describe(), DocumentText, index_links(), sha(), apg_coverage(), edition_for() (+11 more)

### Community 4 - "validate.mjs"
Cohesion: 0.09
Nodes (52): [command, ...args], assertExactKeys(), assertObservedValueType(), assertValueType(), compileApplicability(), evaluate(), FACT_TYPES, isRecord() (+44 more)

### Community 5 - "audit-plan-candidates.cjs"
Cohesion: 0.07
Nodes (30): git(), readReleaseCommits(), { spawnSync }, validateReleaseCommit(), validateReleaseCommits(), changedPaths(), { execFileSync }, files (+22 more)

### Community 6 - "routing.cjs"
Cohesion: 0.14
Nodes (31): audit(), branchIssueNumbers(), classify(), distinctiveTitleWords(), { execFileSync }, extractPaths(), findPrForMergeSubject(), fmtCommit() (+23 more)

### Community 7 - "serve-graph.cjs"
Cohesion: 0.22
Nodes (9): createServer(), fs, http, listen(), attempt(), main(), path, resolveRequest() (+1 more)

### Community 8 - "common.cjs"
Cohesion: 0.05
Nodes (88): fs, fs, main(), parse(), path, archive(), cell(), ensureIndex() (+80 more)

### Community 9 - "reconcile-merges.cjs"
Cohesion: 0.19
Nodes (25): addMetaLink(), addMetaRow(), addRelationship(), applyView(), buildIndexes(), buildLegend(), buildModel(), buildRenderer() (+17 more)

### Community 10 - "semantic-release-notes.cjs"
Cohesion: 0.14
Nodes (27): main(), parseArgs(), usage(), adjacency(), edgeCost(), edgeKey(), edgeType(), EVIDENCE_TYPE_PRIORITY (+19 more)

### Community 11 - "reconcile-merges.cjs"
Cohesion: 0.21
Nodes (15): remoteSlug(), collectPulls(), copyWikiForDryRun(), { execFileSync }, flattenPages(), fs, githubRequest(), isWikiBotPull() (+7 more)

### Community 12 - "serve-graph.cjs"
Cohesion: 0.25
Nodes (9): filterReleaseCommits(), analyzeCommits(), classify(), clean(), compareText(), generateNotes(), GROUPS, plural() (+1 more)

### Community 13 - "source-issues.mjs"
Cohesion: 0.11
Nodes (14): digest(), evidenceComparableBody(), observationMarker(), preserveOriginalScan(), scanBinding(), scanBindingLine(), batched, binding (+6 more)

### Community 14 - "merge-wiki-sync.cjs"
Cohesion: 0.12
Nodes (28): absentChecks(), ACTIONS_BOT, actionsCommits(), checkState(), { execFileSync }, FAILING, hasWikiIdentity(), isId() (+20 more)

### Community 15 - "routing.js"
Cohesion: 0.36
Nodes (10): closesFence(), fenceMarker(), fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections() (+2 more)

### Community 17 - "registry-readiness.cjs"
Cohesion: 0.67
Nodes (3): fs, main(), waitForRegistry()

## Knowledge Gaps
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `repoRoot()` connect `common.cjs` to `on-merge-sync.cjs`, `routing.cjs`, `serve-graph.cjs`, `semantic-release-notes.cjs`, `reconcile-merges.cjs`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `contract-v1.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.06779661016949153 - nodes in this community are weakly interconnected._
- **Why does `validateStandards()` connect `validate.mjs` to `common.cjs`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Should `common.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.0929281122150789 - nodes in this community are weakly interconnected._
- **Should `on-merge-sync.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.10453283996299723 - nodes in this community are weakly interconnected._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.08313725490196078 - nodes in this community are weakly interconnected._
- **Should `validate.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.0853302162478083 - nodes in this community are weakly interconnected._