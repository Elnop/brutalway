---
'@brutalway/dependency-cruiser-config': patch
---

The `no-cross-shared` and `no-cross-sub-shared` messages propose nesting before merging: a shared domain whose private `shared/features/` holds the concept it depends on, or a sub-feature or a member that imports the `shared/features/` of its parent. Merging stays for two shared features that are one concept.
