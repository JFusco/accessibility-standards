---
status: "implemented"
executed: true
evidence: ["scripts/release/wait-for-attestation.cjs"]
source_tool: "codex"
source: "JFusco/accessibility-standards/issues/199"
topics: ["project-maintenance"]
digest: "a98051d164e02af50cff497bd9279654c17f8a9fa060334c44889c6cc8255b31"
---

# Wait for delayed npm provenance

1. Treat an HTTP 404 on the exact attestation endpoint as pending evidence during post-publication verification.
2. Bound reads to ten minutes, sleep with capped backoff and keep the original package, digest, source revision and run identity.
3. Preserve a visible timeout with the observed commit. Never republish automatically or notify before verification.
4. Exercise late and missing responses with injected clocks and isolated readers and verify the normal hosted release.
