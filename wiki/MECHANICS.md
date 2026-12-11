# Wiki mechanics

The wiki records why the project changed. Source code remains authoritative for current behavior, but it is never a node in the wiki graph.

## Same-delivery rule

`Sync context wiki` writes the journal entry for every merged pull request with a substantive change after it merges, so an ordinary delivery adds no journal entry by hand. When Claude, Codex, or Cursor executes a plan, include these records in the initial candidate handed to review, not in a later repair:

1. Archive the executed plan with `node scripts/wiki/archive-plan.cjs <plan> --status implemented --evidence "<commit, PR, test, or exact path>" --topic "<slug>"`. Use `partial` when only part was delivered.
2. Add a dated page under `wiki/journal/` describing the change, rationale, verification evidence, and affected topic pages.
3. Update durable decisions under the affected `wiki/topics/` page.
4. Run `node scripts/wiki/build-graph.cjs` and `node scripts/wiki/check.cjs`.
5. Make the pull request describe the wiki changes it actually contains.

Implemented and partial plan archives require evidence and at least one existing topic. Plans classified as `not-implemented`, `superseded`, or `out-of-scope` remain audit rows in [the plan ledger](./plans/INDEX.md); their bodies are not copied into the wiki and may remain topicless.

## Frontmatter relationships

Topic links may be declared with `topics: [topic-slug]`. Journal entries may link archived plans with `plans: [archive-filename.md]`. Every referenced topic and plan must exist; unresolved relationships fail validation.

Ordinary relative Markdown links between wiki pages are graph relationships too. Links to code or other files outside `wiki/`, like web citations, do not become nodes or edges.

## Recovery and checks

- `node scripts/wiki/navigate.cjs --intent why|wiring|impact --query "<terms>"` returns the deterministic, byte-counted Markdown itinerary. Use exact `--from`/`--to` IDs after an ambiguous result; never bulk-load the wiki.
- `node scripts/wiki/discover-plans.cjs` scans repository history plus Claude, Cursor, active Codex, and archived Codex plan stores.
- `node scripts/wiki/build-graph.cjs` deterministically regenerates the wiki-only graph and connection summary.
- `node scripts/wiki/check.cjs` rejects stale output, dangling relationships, non-wiki nodes, or executed archives without evidence and a topic.
- The installer-owned pre-commit block is fail-open: it warns about executed plans that still need an evidence audit, rebuilds, and stages generated graph artifacts without blocking uncertain execution classification or lifecycle failures. It preserves a preceding command's nonzero status so advisory wiki work cannot mask a blocking lint or test gate.

GitHub reconciliation uses the canonical `Sync context wiki` and `Sync wiki issue state` Actions, and `Merge wiki PRs` merges their green canonical PRs and requests one rebuild per conflicting head. They use reviewable `bot/wiki-*` branches, Node 24.14.0, and a `BOT_TOKEN` secret with contents and pull-request write access. Merge sync is event-driven with manual merged-PR replay. Issue state runs weekly on Mondays at 11:30 UTC (`30 11 * * 1`) because cited issues can close or reopen without a repository event. Both paginate API evidence, use force-with-lease, reopen unmerged bot PRs, and set `GRAPHIFY_SKIP_HOOK=1`; developer Git events retain native Graphify behavior.
