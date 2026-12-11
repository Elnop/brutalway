import { defineRule } from '@oxlint/plugins';
import type { ESTree } from '@oxlint/plugins';
import { doubleFindings } from '#src/features/double-types-its-source/lib/doubleFindings.ts';
import type { ExpectedSource } from '#src/features/double-types-its-source/doubleFindingTypes.ts';
import messages from '#src/messages.json' with { type: 'json' };
import { packageRoot } from '#src/shared/features/src-path/lib/packageRoot.ts';
import { stripExtension } from '#src/shared/features/src-path/lib/stripExtension.ts';

const MOCKS_FOLDER = 'test/support/mocks/';
const PACKAGES_FOLDER = 'node-packages/';

function expectedSource(filename: string): ExpectedSource | undefined {
  const root = packageRoot(filename);
  if (root === undefined) return undefined;
  const path = filename.slice(root.length + 1).replaceAll('\\', '/');
  if (!path.startsWith(MOCKS_FOLDER)) return undefined;
  const mocked = stripExtension(path.slice(MOCKS_FOLDER.length));
  if (mocked.startsWith(PACKAGES_FOLDER)) {
    const name = mocked.slice(PACKAGES_FOLDER.length);
    return { display: name, accepted: [name] };
  }
  return { display: `@/${mocked}`, accepted: [`@/${mocked}`, `#src/${mocked}`] };
}

export const doubleTypesItsSource = defineRule({
  meta: {
    type: 'problem',
    docs: { description: 'A double in test/support/mocks type-imports its own source.' },
    messages: {
      missingTypeImport: messages.missingTypeImport,
      untypedExport: messages.untypedExport,
      typedAgainstOtherExport: messages.typedAgainstOtherExport,
      wrappedType: messages.wrappedType,
      castExport: messages.castExport,
      mockWithoutImplementation: messages.mockWithoutImplementation,
      untypedMockFunction: messages.untypedMockFunction,
      runnerNotImported: messages.runnerNotImported,
      forbiddenExportForm: messages.forbiddenExportForm,
    },
    schema: [],
  },
  create(context) {
    const calls: ESTree.CallExpression[] = [];
    return {
      Program() {
        calls.length = 0;
      },
      CallExpression(call) {
        calls.push(call);
      },
      'Program:exit'(program) {
        const expected = expectedSource(context.filename);
        if (expected === undefined) return;
        for (const { node, messageId, data } of doubleFindings(program, expected, calls)) {
          context.report({ node, messageId, data });
        }
      },
    };
  },
});
