---
topics: [project-maintenance]
issue: 'https://github.com/jfusco/accessibility-standards/issues/46'
issues: ['https://github.com/jfusco/accessibility-standards/issues/46']
---
# Check APG index review inputs

The APG [patterns](2026-11-24-review-apg-patterns-index.md) and [practices](2026-11-24-review-apg-practices-index.md) index reviews used the same method. Each reproduced the observed digest, matched the index links to the coverage manifest and reconciled the union of affected record IDs. Neither review used the index digest as evidence about the linked pages. The operating guide now states this method. A scanner self-test checks the inputs it depends on: each index observation lists exactly the manifest's record ID union, and every linked page has its own observation and reviewed digest. `pnpm verify:ci` runs the self-test through `pnpm test:scan`, so a manifest or scanner change that breaks those inputs fails before the scheduled scan. Comparing live index links remains a reviewer step because it requires a fresh retrieval. [Issue](https://github.com/JFusco/accessibility-standards/issues/46) · [Operating guide](../../OPERATING.md)
