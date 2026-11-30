---
topics: [project-maintenance]
issue: 'https://github.com/jfusco/accessibility-standards/issues/22'
issues: ['https://github.com/jfusco/accessibility-standards/issues/22']
---
# Accept the HTML Standard baseline

The source scan reported that the single-page HTML Living Standard had changed. Its only affected record is `semantics.hidden-inert`. The issue's observed digest was already stale. A fresh retrieval with the repository scanner on 2026-11-30 produced `f1c1956d…f678`, which matches the latest scan observation. The whatwg/html commits made after the baseline concern image `sizes`, link colors, form-element removal, custom element registries, navigation, fetch timing, editorial fixes, and blur. The blur change lets `blur()` run after an element has become non-focusable. It does not change any author requirement. The inert-attribute section still says to keep critical content out of an inert subtree, to obscure inert content visually, and that inert content is not perceivable or interactive. `hidden=until-found` is still defined. No contract record changed. The multipage interaction page has its own baseline and needs a separate review. [HTML Standard](https://html.spec.whatwg.org/) · [Inert attribute](https://html.spec.whatwg.org/multipage/interaction.html#the-inert-attribute) · [Source review](https://github.com/JFusco/accessibility-standards/issues/22)
