---
topics: [project-maintenance]
issue: 'https://github.com/jfusco/accessibility-standards/issues/173'
issues: ['https://github.com/jfusco/accessibility-standards/issues/173']
---

# Reviewed the December 9 HTML Standard

JFusco/accessibility-standards#173 flagged a changed normalized digest for the single-page HTML Standard. Its root locator covers the whole document for `semantics.hidden-inert`. Both sealed captures opened with the Office recipient key and passed authentication against their run, attempt and revision. `scripts/source_document.py` reproduces the reviewed digest `9e75b4b8…b4a0` from the December 4 capture. It also reproduces the observed digest `e59c9f89…1f3a` from the December 9 capture. The normalized root grew from 4,554,292 to 4,554,834 characters.

The captures are whatwg/html commit snapshots `bcc74804` and `8605b9fd`. The seven commits between them cover parser abort in `document.open()`, logical orientation for range, meter and progress, and `focus()` skipping scroll and focus indication when focus does not move. The others are an editorial reordering of script-fetch parameters, the permissions-policy check for cross-origin isolation, the import-map integrity base URL and the navigation timing type. All seven change user-agent algorithms or editorial wording. The focusing steps still refuse a focusable area whose DOM anchor is inert; they now return false. The text from “6.1 The hidden attribute” up to “6.4 Tracking user activation” is identical in both captures: 18,171 characters with SHA-256 `3f46449d…c7cbe0`. That span covers the hidden attribute, page visibility, inert subtrees, modal dialogs and inert subtrees, and the inert attribute. `hidden=until-found` is still defined.

The observation has no impact on `semantics.hidden-inert`, and no contract record changed. The accepted digest and companion evidence advance to the December 9 scan's sealed capture. The Interaction chapter keeps its own baseline.

[Issue #173](https://github.com/JFusco/accessibility-standards/issues/173) · [Reviewed capture](https://github.com/JFusco/accessibility-standards/actions/runs/47343029422) · [Observed capture](https://github.com/JFusco/accessibility-standards/actions/runs/48312137027) · [whatwg/html window](https://github.com/whatwg/html/compare/bcc748046c5d9e92bb958221cf0e7ffaa0b740f6...8605b9fd4af8dce9be6df67cfd4592836ae64857)
