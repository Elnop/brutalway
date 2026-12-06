---
'@brutalway/playwright-fixtures': patch
---

`axeViolations` switches off CSS transitions and animations before it analyses the page, so a button that fades in while the data arrives is read in its final colors instead of failing color-contrast halfway through the transition.
