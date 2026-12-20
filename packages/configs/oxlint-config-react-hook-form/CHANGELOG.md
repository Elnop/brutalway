# @brutalway/oxlint-config-react-hook-form

## 0.3.0

### Minor Changes

- 7a3f5fc: BREAKING: the exported entry `reactHookFormConfig` is now `reactHookFormPreset`, in `src/reactHookFormPreset.ts`. Rename the import in your oxlint config; no alias is kept for the old name.

## 0.2.4

### Patch Changes

- f02c619: @oxlint/plugins 1.96, tested against oxlint 1.96: the two must stay on the same version, or the Rule types of rule tests no longer match

## 0.2.3

### Patch Changes

- 4cd390d: Unit tests move to test/unit, mirroring src; latest @brutalway tools

## 0.2.2

### Patch Changes

- 48bfffc: The README example lists `typescriptConfig()` first in `extends`: the framework configs no longer include the TypeScript base.

## 0.2.1

### Patch Changes

- 0d60dbd: No line of the source goes over 100 columns, and the package lints its own source with `lineWidthConfig`. The messages that were too long to fit are shorter, and each still says what to change. The rule messages of `dependency-cruiser-config` moved to a `messages.json` that the package ships, with a test that no key is unused.

## 0.2.0

### Minor Changes

- a36a8fb: New `forms` option on vite, off by default: the title fields of the example go through `react-hook-form` with `zodResolver(TodoDraftSchema)`. `@brutalway/oxlint-config-react-hook-form` is a new package with `zod-resolver` (every `useForm` takes `resolver: zodResolver(...)`) and `validation-in-schema` (no validation passed to `register`, `useController` or a `Controller`). With `server-state`, `TodoDraftSchema` joins the API schemas and `todosClient.create` takes its inferred type. The CLI now writes `knip.json` the way Prettier formats it, so a long `ignoreDependencies` list no longer fails `prettier --check`.
