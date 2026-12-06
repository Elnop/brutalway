---
'template-react-native': patch
---

`knip --production` reports `expo-font` and `expo-dev-client`, which only the native build loads: `useFonts` now comes from `expo-font` instead of the Google Fonts package, and `expo-dev-client` is listed in `ignoreDependencies`.
