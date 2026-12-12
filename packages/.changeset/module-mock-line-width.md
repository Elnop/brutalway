---
'@brutalway/oxlint-config-typescript': patch
---

The line width rule relaxes, so nothing that passed is reported now. The exemption for a line that is only a module path extends to `jest.mock('<path>', () => require('<path>'))` and `vi.mock('<path>', () => import('<path>'))` on one line, and to the lines Prettier cuts it into: the path argument, `require('<path>'),`, `import('<path>'),` and `await import('<path>'),`. A mock line that holds other code, such as `jest.requireActual`, stays checked.
