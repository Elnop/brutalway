import type { Violation } from '#src/shared/features/violations/ViolationTypes.ts';

export type Layer =
  | 'source'
  | 'free'
  | 'router'
  | 'features'
  | 'domains'
  | 'feature'
  | 'domain'
  | 'shared'
  | 'kind'
  | 'locales'
  | 'language';

export type ChildLayer = { layer: Layer; violations: Violation[] };

export type FilesCheck = 'groups' | 'sharedRoot' | 'layerRoot' | 'locales' | 'language' | 'none';
