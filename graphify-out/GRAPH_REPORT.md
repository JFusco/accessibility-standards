# Graph Report - accessibility-standards  (2026-12-24)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 591 nodes · 1457 edges · 17 communities
- Extraction: 88% EXTRACTED · 12% INFERRED · 0% AMBIGUOUS · INFERRED: 168 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `d17e4ca8`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- on-merge-sync.cjs
- common.cjs
- contract-v1.mjs
- publish-refresh.cjs
- validate.mjs
- audit-plan-candidates.cjs
- routing.cjs
- merge-wiki-sync.cjs
- audit-plan-candidates.cjs
- ref_node_fs
- semantic-release-notes.cjs
- reconcile-merges.cjs
- serve-graph.cjs
- reconcile-merges.cjs
- semantic-release-notes.cjs
- routing.js
- retired-links.cjs

## God Nodes (most connected - your core abstractions)
1. `reconcile()` - 23 edges
2. `repoRoot()` - 22 edges
3. `validateStandards()` - 21 edges
4. `collect()` - 20 edges
5. `projection()` - 20 edges
6. `buildArtifacts()` - 19 edges
7. `slash()` - 16 edges
8. `digest()` - 15 edges
9. `discover()` - 15 edges
10. `git()` - 15 edges

## Surprising Connections (you probably didn't know these)
- `main()` --calls--> `walk()`  [EXTRACTED]
  scripts/wiki/check.cjs → scripts/wiki/lib/common.cjs
- `fromArgs()` --calls--> `digest()`  [EXTRACTED]
  scripts/wiki/archive-plan.cjs → scripts/wiki/lib/common.cjs
- `validateArchiveInput()` --calls--> `digest()`  [EXTRACTED]
  scripts/wiki/archive-plan.cjs → scripts/wiki/lib/common.cjs
- `candidate()` --calls--> `digest()`  [EXTRACTED]
  scripts/wiki/lib/plans.cjs → scripts/wiki/lib/common.cjs
- `validateArchiveInput()` --calls--> `ensureInside()`  [EXTRACTED]
  scripts/wiki/archive-plan.cjs → scripts/wiki/lib/common.cjs

## Import Cycles
- None detected.

## Communities (17 total, 0 thin omitted)

### Community 0 - "on-merge-sync.cjs"
Cohesion: 0.07
Nodes (71): fs, main(), path, crypto, digest(), ensureInside(), { execFileSync }, fs (+63 more)

### Community 1 - "common.cjs"
Cohesion: 0.09
Nodes (51): buildDistribution(), buildProjectionManifest(), buildLaneCoverage(), canonicalize(), digest(), stable(), byId(), profileContractDigest() (+43 more)

### Community 2 - "contract-v1.mjs"
Cohesion: 0.08
Nodes (31): commit, source, admit(), checkRange(), confirm(), descendant(), fs, { join } (+23 more)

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
Nodes (34): fs, main(), parse(), path, archive(), cell(), ensureIndex(), fromArgs() (+26 more)

### Community 7 - "merge-wiki-sync.cjs"
Cohesion: 0.11
Nodes (31): { execFileSync }, mergeGh(), repositoryRead(), absentChecks(), ACTIONS_BOT, actionsCommits(), checkState(), defaultGh (+23 more)

### Community 8 - "audit-plan-candidates.cjs"
Cohesion: 0.14
Nodes (31): audit(), branchIssueNumbers(), classify(), distinctiveTitleWords(), { execFileSync }, extractPaths(), findPrForMergeSubject(), fmtCommit() (+23 more)

### Community 9 - "ref_node_fs"
Cohesion: 0.13
Nodes (17): [command, ...args], guidance, initConsumer(), resolveContract(), filesUnder(), loadSchemas(), loadStandards(), packageRoot (+9 more)

### Community 10 - "semantic-release-notes.cjs"
Cohesion: 0.14
Nodes (23): fs, main(), parse(), path, remoteSlug(), walk(), association(), auditedDigests() (+15 more)

### Community 11 - "reconcile-merges.cjs"
Cohesion: 0.11
Nodes (14): digest(), evidenceComparableBody(), observationMarker(), preserveOriginalScan(), scanBinding(), scanBindingLine(), batched, binding (+6 more)

### Community 12 - "serve-graph.cjs"
Cohesion: 0.15
Nodes (23): adjacency(), edgeCost(), edgeKey(), edgeType(), EVIDENCE_TYPE_PRIORITY, formatBytes(), formatGithubRef(), formatRoute() (+15 more)

### Community 13 - "reconcile-merges.cjs"
Cohesion: 0.22
Nodes (14): collectPulls(), copyWikiForDryRun(), { execFileSync }, flattenPages(), fs, githubRequest(), isWikiBotPull(), main() (+6 more)

### Community 14 - "semantic-release-notes.cjs"
Cohesion: 0.28
Nodes (9): filterReleaseCommits(), analyzeCommits(), classify(), clean(), compareText(), generateNotes(), GROUPS, plural() (+1 more)

### Community 15 - "routing.js"
Cohesion: 0.36
Nodes (10): closesFence(), fenceMarker(), fs, main(), readableText(), REQUIRED_CHECKS, REQUIRED_SECTIONS, sections() (+2 more)

### Community 16 - "retired-links.cjs"
Cohesion: 0.25
Nodes (7): collectTokens(), markdown, obsidianCommentBlock(), parseParagraph, propertyLinks(), retiredLinkCandidates(), startsCommentInParagraph()

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `referencesRetiredConnections()` connect `on-merge-sync.cjs` to `retired-links.cjs`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `on-merge-sync.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.07037037037037037 - nodes in this community are weakly interconnected._
- **Why does `validateStandards()` connect `validate.mjs` to `ref_node_fs`, `common.cjs`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `common.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.09134906231094979 - nodes in this community are weakly interconnected._
- **Should `contract-v1.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.07826694619147449 - nodes in this community are weakly interconnected._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.08313725490196078 - nodes in this community are weakly interconnected._
- **Should `validate.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.11515151515151516 - nodes in this community are weakly interconnected._