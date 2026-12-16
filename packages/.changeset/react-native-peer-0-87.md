---
'@brutalway/oxlint-config-react-native': minor
---

Report `.toSorted(` and `Array.fromAsync(`, which Hermes lacks and which crash an app at startup while Jest, on Node, passes: replace `.toSorted(compare)` by `[...items].sort(compare)` and `Array.fromAsync(source)` by a `for await...of` loop. `unicorn/no-array-sort` is now off, since it pushed `sort` toward `toSorted`. The preset also requires `react-native` 0.87 or later as a peer dependency, as brutalway follows the current React Native and Expo SDK 58.
