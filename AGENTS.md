# Accessibility Standards — agent guide

## Project scope

This repository defines versioned accessibility contracts for web interfaces.
Validate claims against the cited primary authority. Distinguish normative
requirements, APG guidance and project policy.

After executing a plan, include the dated wiki journal and affected topic
update in the initial candidate per [wiki mechanics](wiki/MECHANICS.md).
Describe those updates accurately in the PR. Merge sync journals other
substantive merged PRs.

## Code and folder structure

Group standards under the relevant domain in `src/`, with primary source
records in `sources/` and contract schemas in `schemas/`. Keep command
entry points in `bin/`, reusable code in `lib/` and tests in `tests/`.

Keep files focused on one responsibility. Follow the surrounding folder
layout and naming conventions. Split independent behavior into its own file
and test it at the boundary it changes.

### Project workflows

[Verification](#development-and-verification) · [Git delivery](#git-delivery-flow) · [Graphify](#graphify-repository-workflow) · [Context wiki](#context-wiki)

## Development and verification

Use Node 24.14+ and the pnpm version pinned in `package.json`. Run
`pnpm install --frozen-lockfile` and `pnpm run verify:ci`.
For implementation changes, run the `review-implementation` skill against
an explicit Git base and the complete scoped change. Resolve findings and
verify the final revision.

## Commit message standard

Use `type(scope): action` with a lowercase scope and an imperative subject
of at most 50 characters. Separate the body with a blank line and wrap
body and footer lines at 72 characters.

## Release rules

For documentation-only changes, include `[skip release]` in every commit
subject and the PR title. An unmarked `docs` commit triggers a patch.
The release workflow publishes qualifying changes from `main`.

## Git delivery flow

For Office assignments, follow the supplied instructions. The Office owns
publication and closeout. For interactive delivery, use these steps.

1. Start from current `main`. In a safe checkout, switch to `main` and run
   `git pull --ff-only`. If the checkout is busy or has local work, fetch
   `origin/main` and use a clean, isolated worktree. Preserve unrelated edits.
2. Create one actionable issue with existing labels
   using `github-issue-creator`, or reuse the issue the request names.
   Read back the saved issue and labels before creating the branch.
3. Create `codex/<issue-number>-<short-slug>` from the updated base.
4. Implement only the issue scope. Run focused tests and `pnpm run verify:ci`.
5. Review the staged diff. Commit only intended files with a scoped
   Conventional Commit and push the issue branch. Never bypass hooks,
   failing checks or branch protection. Never push directly to `main`.
6. Use a conventional title and the exact `.github/pull_request_template.md`
   headings in order. Replace placeholders, include `Closes #<issue-number>`,
   record checks, risks and rollback, and complete the checklist. Run
   `pnpm run lint:pr` before opening the PR against `main`. Read back the
   saved title, body, issue link and head.
7. Resolve review findings and verify required checks on the current PR
   head. Repeat after edits. Complete independent review before merging.
   The Office merges board-delivered PRs after
   review and checks pass. Only The Office merges Pin Courier and retained
   Dependabot PRs. For other interactive work, merge only with user
   authorization. Otherwise stop at the verified PR.
8. Verify the merged PR, head, issue closure and board status. When safe,
   fast-forward the primary checkout. Never remove it. Remove only
   this delivery’s local and remote branches whose tips match the merged
   head, clean temporary worktrees and scratch files. Preserve dirty,
   advanced, unmerged or unrelated work and retained evidence.
   Report anything left in place.

## Graphify repository workflow

Use the [Graphify skill](.agents/skills/graphify/SKILL.md) for maintained code in bin/, lib/, scripts/. GitHub refreshes the shared code map after mapped source reaches main. The canonical map-only PR merges after its current-head checks pass.

<!-- wiki-skill:start -->
## Context wiki

Use `wiki/` as this repository's durable record of executed plans, decisions, and substantive change history. Never bulk-load `wiki/`.

- For an exact current-code, file, symbol, or command question, inspect the named source or use targeted source `rg`; do not load history.
- For a direct single-topic history or rationale question, start at `wiki/INDEX.md` when it exists and open only the page it routes to.
- Only for a cross-page why, wiring, ownership, or impact question, run `node scripts/wiki/navigate.cjs --intent why --query "<terms>"` before opening wiki pages. Use `wiring` for ownership/dependencies and `impact` for change scope.
- Query with exact slugs, identifiers, symbols, or repository-qualified GitHub references. Never use a bare issue or PR number such as `#123`.
- When both endpoints are known, use exact `--from` and `--to` node IDs.
- Trust the router's deterministic weighted shortest route, which accounts for relationship cost, hubs, and page bytes. Open only its itinerary; never add candidates, neighbors, or adjacent pages.
- Read itinerary pages sequentially, never speculatively in parallel, and stop as soon as the answer is grounded.
- If resolution is ambiguous, rerun with one returned exact ID; never open every candidate.
- Never use `grep`, `find`, or recursive `rg` as initial wiki discovery. After a router miss, run at most one root-scoped exact search: `rg -n --fixed-strings "<exact term>" wiki/`. If it fails, inspect one known source path or ask one focused question; never widen the search.
- After executing a Claude, Codex, or Cursor plan, archive it and add the journal/topic updates in the same delivery per `wiki/MECHANICS.md`.
- Run `node scripts/wiki/discover-plans.cjs` to recover missed plans and `node scripts/wiki/check.cjs` before completion.
- The router builds relationships directly from Markdown under `wiki/`; never add code nodes.

This managed block was installed for Codex, Cursor, and Claude (via `@AGENTS.md` in `CLAUDE.md`).
<!-- wiki-skill:end -->
