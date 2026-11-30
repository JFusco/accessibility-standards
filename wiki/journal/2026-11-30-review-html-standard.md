---
topics: [project-maintenance]
---
# Accept the HTML Standard baseline

The index scan reported a changed digest for the HTML Standard, which `semantics.hidden-inert` cites. The living standard changed again before review, so a fresh retrieval on 2026-11-30 (Last-Modified 2026-11-27) was reviewed instead of the intermediate observation. The repository scanner reproduced that capture's digest. The upstream changes published since the baseline touch fetch, navigation, images, forms, custom elements and editorial text. The only focus-related change lets `blur()` run after an element becomes non-focusable, which is user-agent behavior. The current hidden attribute, inert subtree and inert attribute sections still support every HTML-derived clause of the record, so no contract record changed. The multipage interaction page keeps its own baseline and review. [HTML Standard](https://html.spec.whatwg.org/) · [Source review](https://github.com/JFusco/accessibility-standards/issues/33)
