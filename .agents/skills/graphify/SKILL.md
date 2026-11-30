---
name: graphify
description: Trace relationships in the maintained Accessibility Standards code map.
---

# Accessibility Standards code map

Use Graphify 0.9.105 from the repository root. The mapped directories are bin/, lib/, scripts/.
Open `graphify-out/graph.html` to browse the map or use `graphify query`,
`graphify explain` and `graphify path`. Verify exact behavior in source.

Install dependencies using the repository instructions. From the persistent primary
checkout, run `graphify hook install` and check `graphify hook status`. Native hooks
refresh local previews there and skip linked worktrees. Set `GRAPHIFY_SKIP_HOOK=1`
for Git operations in a standalone disposable checkout to skip Graphify previews.
Keep the repository's validation hooks active in every checkout. Keep query
memories, caches and the manifest local.

GitHub checks freshness after merges to main. The Graphify refresh workflow
publishes only the six shared map artifacts through a checked pull request.
For a local code-only rebuild, run:

```sh
PYTHONHASHSEED=0 GRAPHIFY_MAX_WORKERS=1 graphify extract . --code-only --force
PYTHONHASHSEED=0 graphify update .
```
