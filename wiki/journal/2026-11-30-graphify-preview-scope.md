---
topics: [project-maintenance]
plans: [2026-11-30-document-graphify-preview-scope-1712a981c0.md]
issue: 'https://github.com/jfusco/accessibility-standards/issues/65'
issues: ['https://github.com/jfusco/accessibility-standards/issues/65']
---

# Document Graphify preview scope

Native Git hooks refresh previews in the persistent primary checkout and skip linked worktrees. For Git operations in a standalone disposable checkout, `GRAPHIFY_SKIP_HOOK=1` skips previews and leaves ordinary validation hooks active. The setting applies to those operations, so persistent development keeps its previews. [Graphify skill](../../.agents/skills/graphify/SKILL.md)

GitHub publishes the shared map through a checked map-only pull request after mapped changes reach the default branch. The publishing run built the map and merged PR #41. The run triggered by that merge passed freshness and skipped rebuilding and publishing. [Publishing job](https://github.com/JFusco/accessibility-standards/actions/runs/46347741164/job/141613926501) · [Map PR #41](https://github.com/JFusco/accessibility-standards/pull/41) · [Freshness job](https://github.com/JFusco/accessibility-standards/actions/runs/46347855032/job/141614302297)

[Delivery issue](https://github.com/JFusco/accessibility-standards/issues/65)
