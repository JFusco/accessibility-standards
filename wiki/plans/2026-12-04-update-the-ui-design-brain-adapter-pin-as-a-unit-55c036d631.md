---
status: "implemented"
executed: true
evidence: ["JFusco/accessibility-standards#96 and src/applicability/ui-design-brain-bindings.yml"]
source_tool: "repository"
source: "Catalog pin maintenance plan"
topics: ["project-maintenance"]
digest: "55c036d631b244bf72033bb58bc631d36db807b55d0e89a7bb5104a198a388c8"
---

# Update the UI Design Brain adapter pin as a unit

1. Compare both published catalog manifests and their digests.
2. Update the exact adapter version references with the npm dependency, retaining all catalog provenance checks.
3. Configure Pin Courier to leave coordinated updates of this package to repository maintenance.
4. Verify the frozen install, CI and packed consumer before ordinary Git delivery.
