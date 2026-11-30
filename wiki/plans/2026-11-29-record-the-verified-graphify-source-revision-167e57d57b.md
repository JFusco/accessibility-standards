---
status: "implemented"
executed: true
evidence: ["scripts/graphify/refresh.cjs"]
source_tool: "codex"
source: "Graphify hosted verification"
topics: ["project-maintenance"]
digest: "167e57d57be8651e50ccb63eb40ab772fee4a84149b02f1a5163326da25eb8be"
---

# Record the verified Graphify source revision

When mapped inputs change without changing graph topology, Graphify can retain its previous source stamp. After a successful incremental update, the refresh checks that stamp. It runs native code-only extraction and clustering if the stamp still refers to the older commit. The next freshness check can then skip a map-only merge.
