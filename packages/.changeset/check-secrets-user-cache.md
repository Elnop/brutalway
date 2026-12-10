---
'@brutalway/check-secrets': minor
---

check-secrets keeps the gitleaks it downloads in the user cache folder (`$XDG_CACHE_HOME/brutalway/check-secrets/` or `~/.cache/brutalway/check-secrets/` on Linux, `~/Library/Caches/brutalway/check-secrets/` on macOS, `%LOCALAPPDATA%\brutalway\check-secrets\` on Windows), shared by all projects, instead of `node_modules/.cache/check-secrets/`. A tool that scans the project folder, like dependency-cruiser expanding `@(test)`, no longer hits the temporary folder of a download in progress and fails with ENOENT. Two projects downloading at once no longer fail each other. The old `node_modules` copy is no longer used: delete it if you want the space back.
