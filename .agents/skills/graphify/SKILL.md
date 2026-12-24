---
name: graphify
description: Trace relationships in the maintained Accessibility Standards code map.
---

# Accessibility Standards code map

Use Graphify 0.9.105 from the repository root. The mapped directories are bin/, lib/, scripts/.
Open `graphify-out/graph.html` to browse the map or use `graphify query`,
`graphify explain` and `graphify path`. Verify exact behavior in source.

## Publishing and previews

GitHub is the only automatic publisher. After mapped changes reach main,
the refresh workflow publishes the six shared files in a checked map-only
PR. A local map can lag branch edits. Check the source directly.

Keep validation hooks enabled. Leave Graphify rebuild hooks uninstalled.
The [shared graph guide](https://docs.graphify.com/cookbooks/shared-team-graph)
explains why background rebuilds leave pending changes. Here the checked
workflow also publishes HTML, so do not stage local previews.

Run `node --test tests/unit/graphify-policy.test.mjs` in each checkout to detect local
rebuild hooks. If found, review the marked Graphify blocks in the reported hook files
and remove only those blocks. Preserve other hooks and the merge driver.
The bundled uninstaller also removes the driver and its attribute.

For a new clone, use Python with graphifyy 0.9.105 installed to register
the driver separately. Verify the interpreter before configuring Git.

```sh
python3 -m graphify --version
git config --local merge.graphify.name 'Graphify graph union'
git config --local merge.graphify.driver "\"$(python3 -c 'import sys; print(sys.executable)')\" -m graphify merge-driver %O %A %B"
```

For an optional preview, run these commands only in a disposable checkout
of the desired revision. Keep caches, the manifest and query memory local.

```sh
PYTHONHASHSEED=0 GRAPHIFY_MAX_WORKERS=1 graphify extract . --code-only --force
PYTHONHASHSEED=0 graphify update .
```
