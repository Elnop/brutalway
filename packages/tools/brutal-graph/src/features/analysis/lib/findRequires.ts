import type { Program } from 'oxc-parser';
import { findNodes } from '#src/features/analysis/lib/findNodes.ts';
import { requiredSpecifier } from '#src/features/analysis/lib/requiredSpecifier.ts';
import type { RawImport } from '#src/features/analysis/types/ImportsTypes.ts';

export function findRequires(program: Program): RawImport[] {
  return findNodes(program, (node) => {
    const specifier = requiredSpecifier(node);
    return specifier === null ? null : { specifier, kind: 'require' as const, offset: node.start };
  });
}
