---
topics: [project-maintenance]
issue: 'https://github.com/jfusco/accessibility-standards/issues/237'
issues: ['https://github.com/jfusco/accessibility-standards/issues/237']
---

# Keep shared Graphify publishing in GitHub

Background rebuilds can leave generated files dirty after Git returns.
The checked refresh workflow already publishes the shared map and HTML.
Preserve validation hooks and the graph merge driver. Use an isolated
checkout for previews and verify source directly when the map lags edits.

Run `node --test tests/unit/graphify-policy.test.mjs` to check local hook files and setup
guidance. The [maintenance guide](../topics/project-maintenance.md) links to setup.
[Delivery issue](https://github.com/JFusco/accessibility-standards/issues/237)
