# @brutalway/oxlint-config-node

Oxlint config for Node code written in TypeScript: a package, a CLI, a script. It builds on `@brutalway/oxlint-config-typescript`, which you list first in `extends`: this config no longer includes it, and fails with "Plugin 'file-named-after-export' not found" without it.

## Install

```sh
npm install --save-dev @brutalway/oxlint-config-node @brutalway/oxlint-config-typescript oxlint
```

`oxlint.config.ts`:

```ts
import { nodeConfig } from '@brutalway/oxlint-config-node';
import { typescriptConfig } from '@brutalway/oxlint-config-typescript';
import { defineConfig } from 'oxlint';

export default defineConfig({ extends: [typescriptConfig(), nodeConfig] });
```

`package.json`:

```json
"imports": { "#src/*": "./src/*" }
```

## Usage

For tests written with `node:test`, add `@brutalway/oxlint-config-node-test` next to it. `@brutalway/oxlint-config-fastify` extends this config.

## Rules

On top of the TypeScript base:

| Rule             | Rejects                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------ |
| aliases          | relative imports: use the `#src/` alias from the `imports` field of `package.json`               |
| fetch in clients | `fetch` outside an `xClient.ts` file or a test: clients are the only files that call another API |

An `xClient.ts` exports an object whose methods call the API, so it is exempt from the "file named after its single export" rule.
