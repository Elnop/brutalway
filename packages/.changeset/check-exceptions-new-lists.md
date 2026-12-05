---
'@brutalway/check-exceptions': minor
---

check-exceptions counts the known violations of check-repo and check-doc-links and their ignore lists, and no longer counts `.alint-baseline.json`; a project moving off alint deletes that file and any `alint ...` entry of `newRules`.
