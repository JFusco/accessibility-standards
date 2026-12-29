# Graph Report - accessibility-standards  (2026-12-29)

## Corpus Check
- 63 files · ~34,449 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 590 nodes · 1456 edges · 16 communities
- Extraction: 88% EXTRACTED · 12% INFERRED · 0% AMBIGUOUS · INFERRED: 168 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `11a03dc9`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- on-merge-sync.cjs
- common.cjs
- contract-v1.mjs
- publish-refresh.cjs
- validate.mjs
- audit-plan-candidates.cjs
- plans.cjs
- merge-wiki-sync.cjs
- audit-plan-candidates.cjs
- registry-readiness.cjs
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
4. `projection()` - 20 edges
5. `collect()` - 20 edges
6. `buildArtifacts()` - 19 edges
7. `slash()` - 16 edges
8. `digest()` - 15 edges
9. `git()` - 15 edges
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

## Communities (16 total, 0 thin omitted)

### Community 0 - "on-merge-sync.cjs"
Cohesion: 0.06
Nodes (94): fs, main(), parse(), path, archive(), cell(), ensureIndex(), fromArgs() (+86 more)

### Community 1 - "common.cjs"
Cohesion: 0.07
Nodes (62): [command, ...args], buildDistribution(), buildProjectionManifest(), guidance, initConsumer(), resolveContract(), buildLaneCoverage(), canonicalize() (+54 more)

### Community 2 - "contract-v1.mjs"
Cohesion: 0.07
Nodes (33): commit, source, admit(), checkRange(), confirm(), descendant(), fs, { join } (+25 more)

### Community 3 - "publish-refresh.cjs"
Cohesion: 0.08
Nodes (19): verify_retained_root(), apg_page_url(), describe(), DocumentText, index_links(), sha(), apg_coverage(), edition_for() (+11 more)

### Community 4 - "validate.mjs"
Cohesion: 0.12
Nodes (42): assertExactKeys(), assertObservedValueType(), assertValueType(), compileApplicability(), evaluate(), FACT_TYPES, isRecord(), OPS (+34 more)

### Community 5 - "audit-plan-candidates.cjs"
Cohesion: 0.07
Nodes (30): git(), readReleaseCommits(), { spawnSync }, validateReleaseCommit(), validateReleaseCommits(), changedPaths(), { execFileSync }, files (+22 more)

### Community 6 - "plans.cjs"
Cohesion: 0.18
Nodes (18): association(), auditedDigests(), candidate(), collapseByTitle(), discover(), fromMarkdown(), fs, gitHistoryPlans() (+10 more)

### Community 7 - "merge-wiki-sync.cjs"
Cohesion: 0.11
Nodes (31): { execFileSync }, mergeGh(), repositoryRead(), absentChecks(), ACTIONS_BOT, actionsCommits(), checkState(), defaultGh (+23 more)

### Community 8 - "audit-plan-candidates.cjs"
Cohesion: 0.10
Nodes (43): audit(), branchIssueNumbers(), classify(), distinctiveTitleWords(), { execFileSync }, extractPaths(), findPrForMergeSubject(), fmtCommit() (+35 more)

### Community 9 - "registry-readiness.cjs"
Cohesion: 0.67
Nodes (3): fs, main(), waitForRegistry()

### Community 11 - "reconcile-merges.cjs"
Cohesion: 0.15
Nodes (14): digest(), evidenceComparableBody(), observationMarker(), preserveOriginalScan(), scanBinding(), scanBindingLine(), batched, binding (+6 more)

### Community 12 - "serve-graph.cjs"
Cohesion: 0.13
Nodes (26): main(), parseArgs(), usage(), adjacency(), edgeCost(), edgeKey(), edgeType(), EVIDENCE_TYPE_PRIORITY (+18 more)

### Community 13 - "reconcile-merges.cjs"
Cohesion: 0.21
Nodes (15): remoteSlug(), collectPulls(), copyWikiForDryRun(), { execFileSync }, flattenPages(), fs, githubRequest(), isWikiBotPull() (+7 more)

### Community 14 - "semantic-release-notes.cjs"
Cohesion: 0.25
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
  _Cohesion score 0.05549450549450549 - nodes in this community are weakly interconnected._
- **Why does `validateStandards()` connect `validate.mjs` to `common.cjs`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `common.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.06594399277326106 - nodes in this community are weakly interconnected._
- **Should `contract-v1.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.0701344243132671 - nodes in this community are weakly interconnected._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.08313725490196078 - nodes in this community are weakly interconnected._
- **Should `validate.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.11515151515151516 - nodes in this community are weakly interconnected._