---
'@brutalway/dependency-cruiser-config': minor
---

Explicit domains: `src/domains/<d>/` groups features (its members) around a private `shared/`. Shared features move to `shared/features/<x>/`, at every level, and a `shared/` may hold `domains/` too. New rules: `sub-feature-only-from-parent`, `domain-shared-private` and `domain-shared-not-to-features`. `no-cross-feature` and `no-cross-shared` treat the members of a domain as features and shared features of the first level, and the per-level rules count domains and shared levels. Breaking: a project already on the layout renames `src/shared/<x>/` to `src/shared/features/<x>/`.
