import type { ImportKind } from '#src/shared/graph-format/GraphTypes.ts';

export type RawImport = { specifier: string; kind: ImportKind };
