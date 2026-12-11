---
'template-react-native': patch
---

Use @brutalway/check-secrets 0.2.0, which keeps gitleaks in the user cache folder so `deps` no longer fails when it walks node_modules.
