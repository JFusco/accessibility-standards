# Graph Report - accessibility-standards  (2026-12-20)

## Corpus Check
- 62 files · ~34,181 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 588 nodes · 1452 edges · 21 communities
- Extraction: 88% EXTRACTED · 12% INFERRED · 0% AMBIGUOUS · INFERRED: 167 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `af83745a`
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
- plans.cjs
- archive-plan.cjs
- check.cjs
- semantic-release-notes.cjs
- reconcile-merges.cjs
- serve-graph.cjs
- source-issues.mjs
- merge-wiki-sync.cjs
- routing.js
- common.cjs
- ref_node_fs
- refresh-issue-state.cjs
- wiki-graph.cjs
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
- `buildDistribution()` --calls--> `loadStandards()`  [EXTRACTED]
  lib/build.mjs → lib/load.mjs
- `buildDistribution()` --calls--> `validateStandards()`  [EXTRACTED]
  lib/build.mjs → lib/validate.mjs
- `resolveUiPatterns()` --calls--> `resolveUiPatternBindings()`  [EXTRACTED]
  lib/ui-design-brain.mjs → lib/compile-applicability.mjs
- `buildArtifacts()` --calls--> `compileApplicability()`  [EXTRACTED]
  lib/render.mjs → lib/compile-applicability.mjs
- `uiDesignBrainBindingDigest()` --calls--> `digest()`  [EXTRACTED]
  lib/provenance.mjs → lib/digest.mjs

## Import Cycles
- None detected.

## Communities (21 total, 0 thin omitted)

### Community 0 - "contract-v1.mjs"
Cohesion: 0.08
Nodes (31): commit, source, admit(), checkRange(), confirm(), descendant(), fs, { join } (+23 more)

### Community 1 - "common.cjs"
Cohesion: 0.09
Nodes (51): buildDistribution(), buildProjectionManifest(), buildLaneCoverage(), canonicalize(), digest(), stable(), byId(), profileContractDigest() (+43 more)

### Community 2 - "on-merge-sync.cjs"
Cohesion: 0.23
Nodes (21): substantive(), closingIssues(), githubRefs(), normalizeGithubQuery(), normalizeRepository(), parseGithubQuery(), ref(), withoutFencedCode() (+13 more)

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
Cohesion: 0.10
Nodes (43): audit(), branchIssueNumbers(), classify(), distinctiveTitleWords(), { execFileSync }, extractPaths(), findPrForMergeSubject(), fmtCommit() (+35 more)

### Community 7 - "plans.cjs"
Cohesion: 0.19
Nodes (18): walk(), association(), auditedDigests(), candidate(), collapseByTitle(), discover(), fromMarkdown(), fs (+10 more)

### Community 8 - "archive-plan.cjs"
Cohesion: 0.18
Nodes (20): fs, main(), parse(), path, archive(), cell(), ensureIndex(), fromArgs() (+12 more)

### Community 9 - "check.cjs"
Cohesion: 0.24
Nodes (15): fs, main(), path, fieldSpan(), frontmatterProblems(), keyPattern(), list(), parseListLiteral() (+7 more)

### Community 10 - "semantic-release-notes.cjs"
Cohesion: 0.13
Nodes (26): main(), parseArgs(), usage(), adjacency(), edgeCost(), edgeKey(), edgeType(), EVIDENCE_TYPE_PRIORITY (+18 more)

### Community 11 - "reconcile-merges.cjs"
Cohesion: 0.22
Nodes (14): collectPulls(), copyWikiForDryRun(), { execFileSync }, flattenPages(), fs, githubRequest(), isWikiBotPull(), main() (+6 more)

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

### Community 16 - "common.cjs"
Cohesion: 0.18
Nodes (13): fs, main(), parse(), path, atomicWrite(), crypto, { execFileSync }, fs (+5 more)

### Community 17 - "ref_node_fs"
Cohesion: 0.13
Nodes (17): [command, ...args], guidance, initConsumer(), resolveContract(), filesUnder(), loadSchemas(), loadStandards(), packageRoot (+9 more)

### Community 18 - "refresh-issue-state.cjs"
Cohesion: 0.22
Nodes (14): ensureInside(), hasSymlinkComponent(), advanceFence(), key(), { execFileSync }, fs, issueRefs(), main() (+6 more)

### Community 19 - "wiki-graph.cjs"
Cohesion: 0.35
Nodes (12): remoteSlug(), slash(), collect(), add(), frontmatterTarget(), fs, kind(), normalizeWikiRoot() (+4 more)

### Community 20 - "retired-links.cjs"
Cohesion: 0.25
Nodes (7): collectTokens(), markdown, obsidianCommentBlock(), parseParagraph, propertyLinks(), retiredLinkCandidates(), startsCommentInParagraph()

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `referencesRetiredConnections()` connect `wiki-graph.cjs` to `retired-links.cjs`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `contract-v1.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.07826694619147449 - nodes in this community are weakly interconnected._
- **Why does `validateStandards()` connect `validate.mjs` to `ref_node_fs`, `common.cjs`?**
  _High betweenness centrality (0.021) - this node is a cross-community bridge._
- **Should `common.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.09134906231094979 - nodes in this community are weakly interconnected._
- **Should `publish-refresh.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.08313725490196078 - nodes in this community are weakly interconnected._
- **Should `validate.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.11515151515151516 - nodes in this community are weakly interconnected._
- **Should `audit-plan-candidates.cjs` be split into smaller, more focused modules?**
  _Cohesion score 0.07399577167019028 - nodes in this community are weakly interconnected._