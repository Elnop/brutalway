# @brutalway/oxlint-config-react-native

## 0.6.1

### Patch Changes

- 482a9cb: The peer range on `@brutalway/oxlint-config-typescript` now accepts 0.18.0, and the dependencies on sibling presets point at the releases that export the `*Preset` names.
- Updated dependencies [482a9cb]
- Updated dependencies [482a9cb]
  - @brutalway/oxlint-config-react@0.8.1
  - @brutalway/oxlint-config-zustand@0.5.1

## 0.6.0

### Minor Changes

- 7a3f5fc: BREAKING: the exported entry `reactNativeConfig` is now `reactNativePreset`, in `src/reactNativePreset.ts`. Rename the import in your oxlint config; no alias is kept for the old name.

### Patch Changes

- Updated dependencies [7a3f5fc]
- Updated dependencies [7a3f5fc]
- Updated dependencies [7a3f5fc]
  - @brutalway/oxlint-config-react@0.8.0
  - @brutalway/oxlint-config-typescript@0.18.0
  - @brutalway/oxlint-config-zustand@0.5.0

## 0.5.1

### Patch Changes

- Accept `@brutalway/oxlint-config-typescript` 0.17.x in the peer range.
- Updated dependencies
  - @brutalway/oxlint-config-react@0.7.8
  - @brutalway/oxlint-config-zustand@0.4.10

## 0.5.0

### Minor Changes

- 1fcdd28: Report `.toSorted(` and `Array.fromAsync(`, which Hermes lacks and which crash an app at startup while Jest, on Node, passes: replace `.toSorted(compare)` by `[...items].sort(compare)` and `Array.fromAsync(source)` by a `for await...of` loop. `unicorn/no-array-sort` is now off, since it pushed `sort` toward `toSorted`. The preset also requires `react-native` 0.87 or later as a peer dependency, as brutalway follows the current React Native and Expo SDK 58.

## 0.4.7

### Patch Changes

- 3effc2b: Accept `@brutalway/oxlint-config-typescript` 0.16.x in the peer range.
- Updated dependencies [3effc2b]
  - @brutalway/oxlint-config-react@0.7.7
  - @brutalway/oxlint-config-zustand@0.4.9

## 0.4.6

### Patch Changes

- The peer range of `@brutalway/oxlint-config-typescript` accepts 0.15.
- Updated dependencies
  - @brutalway/oxlint-config-react@0.7.6
  - @brutalway/oxlint-config-zustand@0.4.6

## 0.4.5

### Patch Changes

- The peer range of `@brutalway/oxlint-config-typescript` accepts 0.13 and 0.14.
- Updated dependencies
  - @brutalway/oxlint-config-react@0.7.5
  - @brutalway/oxlint-config-zustand@0.4.5

## 0.4.4

### Patch Changes

- 4cd390d: Unit tests move to test/unit, mirroring src; latest @brutalway tools
- Updated dependencies [4cd390d]
  - @brutalway/oxlint-config-react@0.7.4
  - @brutalway/oxlint-config-typescript@0.12.2
  - @brutalway/oxlint-config-zustand@0.4.4

## 0.4.3

### Patch Changes

- dc9f249: Accept @brutalway/oxlint-config-typescript 0.12 as a peer
- Updated dependencies [dc9f249]
  - @brutalway/oxlint-config-react@0.7.3
  - @brutalway/oxlint-config-zustand@0.4.3

## 0.4.2

### Patch Changes

- 972395f: The typescript config peer range starts at 0.11.1, the first version where the brutal level has no file line cap.
- Updated dependencies [972395f]
- Updated dependencies [972395f]
  - @brutalway/oxlint-config-react@0.7.2
  - @brutalway/oxlint-config-zustand@0.4.2

## 0.4.1

### Patch Changes

- 48bfffc: The README says what happens without `typescriptConfig()` listed first in `extends`.
- Updated dependencies [48bfffc]
- Updated dependencies [788ea85]
- Updated dependencies [48bfffc]
  - @brutalway/oxlint-config-react@0.7.1
  - @brutalway/oxlint-config-typescript@0.11.2
  - @brutalway/oxlint-config-zustand@0.4.1

## 0.4.0

### Minor Changes

- ed6bd4d: `reactNativeConfig` is built on the new versions of the configs it extends, which no longer include the TypeScript base. List `typescriptConfig()` from `@brutalway/oxlint-config-typescript`, which now takes a rigor level, before it in `extends`. `@brutalway/oxlint-config-typescript` becomes a peer dependency (`^0.11.0`).

## 0.3.5

### Patch Changes

- 0d60dbd: No line of the source goes over 100 columns, and the package lints its own source with `lineWidthConfig`. The messages that were too long to fit are shorter, and each still says what to change. The rule messages of `dependency-cruiser-config` moved to a `messages.json` that the package ships, with a test that no key is unused.
- Updated dependencies [0d60dbd]
  - @brutalway/oxlint-config-react@0.6.3
  - @brutalway/oxlint-config-zustand@0.3.4

## 0.3.4

### Patch Changes

- ae7b854: `@brutalway/oxlint-config-typescript` goes from `^0.8.0` to `^0.9.0` and `@brutalway/oxlint-config-react` from `^0.5.0` to `^0.6.0`, so a project that extends react-vite, next or react-native gets the overrides of `test/e2e/**`.
- Updated dependencies [ae7b854]
  - @brutalway/oxlint-config-react@0.6.1
  - @brutalway/oxlint-config-zustand@0.3.2

## 0.3.3

### Patch Changes

- 28aee4e: Colors are a rule of their own, `theme-colors`. A template literal with expressions computes a color and is no longer reported, and `colorFiles([...])`, from `@brutalway/oxlint-config-react-native/colorFiles`, lets a project name the modules that work on colors. Tests may import AsyncStorage to seed or clear it, and `designSystemPrimitives` skips type-only imports.

## 0.3.2

### Patch Changes

- 8f4a1ee: Colors are reported anywhere outside a `*ThemeConfig.ts` file, not only in `StyleSheet.create`: hex strings, `rgb(`, `rgba(`, `hsl(` and `hsla(` strings and templates, and a CSS color name given to a prop or a key ending in `color`. `fontWeight` in a `StyleSheet.create` is reported, since a custom font on Android has a single weight. AsyncStorage is only imported in an `xStorage.ts` file. `designSystemPrimitives({ components, files })`, from `@brutalway/oxlint-config-react-native/designSystemPrimitives`, reserves react-native components to the design system, off unless a project adds it.
- Updated dependencies [bcca4c7]
- Updated dependencies [98f97a7]
  - @brutalway/oxlint-config-react@0.5.3
  - @brutalway/oxlint-config-zustand@0.3.1

## 0.3.1

### Patch Changes

- d431307: The README shows how to build the styles of a theme that changes at runtime so that `no-unused-styles` still sees their uses: the function that creates the sheet assigns it to `styles` before returning it.

## 0.3.0

### Minor Changes

- f38543b: `@brutalway/oxlint-config-react-vite`, `-next` and `-react-native` move to `@brutalway/oxlint-config-react` `^0.5.0` and `@brutalway/oxlint-config-zustand` `^0.3.0`, and `@brutalway/oxlint-config-fastify` to `@brutalway/oxlint-config-node` `^0.3.0`. They all reach `@brutalway/oxlint-config-typescript` 0.8.0:

  - `export default` is rejected, except in the files a tool loads by their default export and the files the framework names (`src/app/` on next and react-native)
  - no orchestrator (`XContainer.tsx`, `XLayout.tsx`, `XPage.tsx`) and no `xRoutes.ts` in a `shared/`, at any depth, instead of under `shared-features/`

## 0.2.0

### Minor Changes

- 1361754: The files of `src/app/`, the routes of Expo Router, are left out of the rules on file names, exports and props. This replaces the rule on the `.tsx` files of `app/` whose name starts with a lowercase letter, which rejected `+not-found.tsx`, `+native-intent.tsx`, kebab-case routes, and the `.ts` routes `+middleware.ts` and `hello+api.ts`. A component in PascalCase inside `src/app/` is no longer checked as application code: it belongs in a feature. A fixture holds every file convention of Expo Router and must lint clean.

## 0.1.0

### Minor Changes

- 7b4e31b: First version of `@brutalway/oxlint-config-react-native`, the oxlint preset for React Native and Expo apps. It extends the React and zustand configs. In `StyleSheet.create`, a color, a size, a spacing, a font or a shadow comes from the theme, with no literal, and a `style` prop takes no object written inline. It runs `no-raw-text`, `no-unused-styles`, `no-single-element-style-arrays` and `split-platform-components` from eslint-plugin-react-native, the Jest rules of oxlint, and lets the route files of Expo Router export a default.
