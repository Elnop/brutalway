---
'@brutalway/check-doc-links': minor
---

check-doc-links reports a relative link to a missing file, a fragment that matches no heading, and an inline-code path with a configured prefix that does not exist; a project fixes them, lists them with `--write-known-violations`, or adds `docLinks.pathPrefixes`/`ignoreTargets`. `--shrink-known-violations` removes the fixed entries and lowers the counts, and `--local` runs only these offline checks.
