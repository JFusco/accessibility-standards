---
topics: [project-maintenance]
issue: 'https://github.com/jfusco/accessibility-standards/issues/23'
issues: ['https://github.com/jfusco/accessibility-standards/issues/23']
---
# Accept the HTML Standard baseline without contract changes

The scheduled scan reported a changed digest for the single-page HTML Standard. The page is a living standard, so the digest in the issue had already been superseded. A fresh retrieval on 2026-11-30 produced the digest the 2026-11-27 scan recorded, and no upstream commits had landed since. The last scan that matched the old baseline ran at 2026-11-24 03:11 UTC. Upstream commits from 2026-11-23 to 2026-11-27 include one that is relevant here. The unfocusing steps no longer require the old focus target to be focusable, so `blur()` can synchronously unfocus an element that has just been hidden. That change affects user agent behaviour only. The current text of the hidden attribute, inert subtrees and inert attribute sections still supports every HTML-derived clause of `semantics.hidden-inert`. No contract record changed, and the accepted baseline now holds the fresh digest. The multipage interaction section keeps its own baseline and needs a separate review. [HTML Standard](https://html.spec.whatwg.org/) · [Unfocusing change](https://github.com/whatwg/html/commit/0162cee0c42a82267354d38fbc6a2503ee295b77) · [Source review](https://github.com/JFusco/accessibility-standards/issues/23)
