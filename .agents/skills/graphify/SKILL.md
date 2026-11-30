---
name: graphify
description: Trace relationships in the maintained Accessibility Standards code map.
---

# Accessibility Standards code map

Use Graphify 0.9.105 from the repository root. The mapped directories are bin/, lib/, scripts/.
Open `graphify-out/graph.html` to browse the map or use `graphify query`,
`graphify explain` and `graphify path`. Verify exact behavior in source.

Install dependencies using the repository instructions, then run
`graphify hook install` and check `graphify hook status` from the primary checkout.
Native hooks refresh local previews and skip linked worktrees. Keep the existing
repository hooks active. Keep query memories, caches and the manifest local.

GitHub checks freshness after merges to main. The Graphify refresh workflow
publishes only the six shared map artifacts through a checked pull request.
For a local code-only rebuild, run:

```sh
PYTHONHASHSEED=0 GRAPHIFY_MAX_WORKERS=1 graphify extract . --code-only --force
PYTHONHASHSEED=0 graphify update .
```
