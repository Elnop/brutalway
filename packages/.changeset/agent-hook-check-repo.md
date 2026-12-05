---
'@brutalway/agent-hook': minor
---

The hook no longer runs alint: on a created file it runs `check-repo`, and on a created file or an edited Markdown file it runs `check-doc-links --local`, each when the project depends on the tool. The project declares `@brutalway/check-repo` or `@brutalway/check-doc-links` in its `dependencies` or `devDependencies`; without them the hook skips the check.
