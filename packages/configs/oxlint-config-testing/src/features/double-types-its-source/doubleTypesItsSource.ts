import { defineRule } from '@oxlint/plugins';
import type { ESTree } from '@oxlint/plugins';
import messages from '#src/messages.json' with { type: 'json' };
import { packageRoot } from '#src/shared/features/package-root/packageRoot.ts';
import { stripExtension } from '#src/shared/features/strip-extension/stripExtension.ts';

const MOCKS_FOLDER = 'test/support/mocks/';
const PACKAGES_FOLDER = 'node-packages/';

type ExpectedSource = { display: string; accepted: string[] };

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

function isTypeNamespaceImportOf(statement: ESTree.Node, accepted: string[]): boolean {
  return (
    statement.type === 'ImportDeclaration' &&
    statement.importKind === 'type' &&
    statement.specifiers.length === 1 &&
    statement.specifiers[0]?.type === 'ImportNamespaceSpecifier' &&
    accepted.includes(stripExtension(statement.source.value))
  );
}

export const doubleTypesItsSource = defineRule({
  meta: {
    type: 'problem',
    docs: { description: 'A double in test/support/mocks type-imports its own source.' },
    messages: {
      missingTypeImport: messages.missingTypeImport,
    },
    schema: [],
  },
  create(context) {
    return {
      Program(program) {
        const expected = expectedSource(context.filename);
        if (expected === undefined) return;
        if (
          program.body.some((statement) => isTypeNamespaceImportOf(statement, expected.accepted))
        ) {
          return;
        }
        context.report({
          node: program,
          messageId: 'missingTypeImport',
          data: { source: expected.display },
        });
      },
    };
  },
});
