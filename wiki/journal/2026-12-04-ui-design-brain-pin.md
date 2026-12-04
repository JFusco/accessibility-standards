---
topics: [project-maintenance]
plans: [2026-12-04-update-the-ui-design-brain-adapter-pin-as-a-unit-55c036d631.md]
issue: 'https://github.com/jfusco/accessibility-standards/issues/96'
issues: ['https://github.com/jfusco/accessibility-standards/issues/96']
---
# Update the UI Design Brain adapter pin as a unit

After the release-age check passed, Pin Courier PR #90 failed Quality because it changed the installed package to 1.18.10 while the binding contract still required 1.18.9. The two published tarballs contain byte-identical catalog manifests with SHA-256 `7682fbb6436f991566c27451542b0adbd3908e2ca70f104d37e0f98203760096`. The approved catalog authority and digests carry forward with the exact package pin. [GitHub Actions attempt](https://github.com/JFusco/accessibility-standards/actions/runs/47200082231/attempts/2)

Maintain the npm pin, schema, validator, binding contract and fixtures together. Review each new catalog against the accepted manifest and update affected bindings when the catalog changes. Pin Courier leaves this single package to that coordinated review. [Maintenance issue](https://github.com/JFusco/accessibility-standards/issues/96)
