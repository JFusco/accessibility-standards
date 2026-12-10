---
topics: [project-maintenance]
issue: 'https://github.com/jfusco/accessibility-standards/issues/174'
issues: ['https://github.com/jfusco/accessibility-standards/issues/174']
---

# Wiki records for unplanned substantive changes

An earlier toolchain delivery was handed to review without its journal and maintenance-topic records. Its PR proposal also said that no wiki edit was needed. A repair added the missing records and corrected the proposal, and an independent review verified the repair. The same-delivery rule already covered substantive changes. Its numbered steps began with plan archiving, however, so the journal and topic steps could look like they applied only to planned work.

The [wiki mechanics](../MECHANICS.md) now make plan archiving conditional on an executed plan. They require the dated journal, with rationale and verification evidence, and the affected topic update in the initial review candidate whether or not a plan existed. The PR must describe those records accurately. Step 3 of the repository instructions links to this rule.

Documentation enforcement was chosen. Whether a change is substantive is a judgment call that a diff or PR-body check cannot detect reliably. The PR template and `pnpm lint:pr` already require the "Wiki records are updated for substantive work" checklist item.

Verification: `node scripts/wiki/build-graph.cjs`, `node scripts/wiki/check.cjs`, `pnpm run verify:ci` and `pnpm lint:pr` against the proposed PR body.

[Delivery issue](https://github.com/JFusco/accessibility-standards/issues/174)
