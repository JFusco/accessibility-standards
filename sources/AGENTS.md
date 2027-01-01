# Reviewing accessibility evidence

Follow the [root agreement](../AGENTS.md) for authority, review and delivery.
The declarations live in `../src/sources.yml`. This folder holds reviewed
evidence. See the [operating guide](../OPERATING.md) before accepting drift.

- Identify the original scan attempt, official URL, affected contracts and
  exact locators. Use a verified publisher edition or a sealed observation
  that reproduces the document and locator evidence. Keep the current
  baseline when either side cannot be established.
- Check each affected section. An unchanged document digest cannot prove
  that the cited fragment still covers the same text. For a moved fragment,
  trace the original claim and its new bounds before accepting a mapping.
- Record the impact or a reason for no impact. Update `reviewed.json` and
  `reviewed-evidence.json` together in the reviewed change. Keep APG index
  decisions separate from decisions about the linked documents.
- Use `pnpm test:scan` from the root for offline scan fixtures and
  `node --test tests/unit/source-issue-evidence.test.mjs` for evidence
  handling. Exercise a moved or missing locator. Never copy private capture
  material into an example or enable capture as part of routine verification.
