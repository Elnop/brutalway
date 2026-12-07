import type { ImportKind } from '#src/shared/graph-format/GraphTypes.ts';

export type ImportRequest = { specifier: string; kind: ImportKind };

export type RawImport = ImportRequest & { offset: number };

export type NetworkTarget = { name: string; path: string; scope: 'remote' | 'same-origin' };

export type RawCall = { offset: number; target: NetworkTarget | null };

export type SourceReading = { imports: RawImport[]; calls: RawCall[] };
