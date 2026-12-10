---
'template-react-native': patch
---

The `deps` script reads `test` as the glob `"@(test)"`, which depcruise accepts without a match: a project with no `test/` folder (no example, no e2e) passes `npm run deps`, and a `test/` added later is cruised without editing the script. The globs of the scripts are in double quotes, which sh and Windows cmd.exe both read the same way.
