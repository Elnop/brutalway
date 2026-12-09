---
'@brutalway/check-tree': minor
---

Explicit domains in the layout: `src/` holds `app/`, `features/`, `shared/` and `domains/`, a domain holds `features/`, `shared/` and `domains/`, and a `shared/` holds `features/` and `domains/` only, so shared features move to `shared/features/<x>/`. A feature holds no `domains/` folder. New rule `layer-root-files` for a file at the root of a domain, of a `features/` or of a `domains/`. Breaking: `src/shared/<x>/` is now reported as `not-a-layer`, rename it to `src/shared/features/<x>/`. `shared-consumers` counts a feature, a domain (nested or not) or a shared feature of the owner as one consumer, reads the members of `shared/domains/` as shared features, and asks a root shared feature used by a single domain to move into that domain's `shared/features/`.
