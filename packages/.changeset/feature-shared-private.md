---
'@brutalway/dependency-cruiser-config': minor
---

New rule `feature-shared-private`: the `shared/` of a feature, of a sub-feature, of a member or of a shared feature is imported only from inside that feature or shared feature, its sub-features and its test mirror. It starts at 0 for check-exceptions: move the importer inside, or move the shared feature up to where both reach it.
