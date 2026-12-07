import type { GraphExternal } from '#src/shared/graph-format/GraphTypes.ts';

export function depSwatchOf(external: GraphExternal): string {
  return `bg-swatch-dep-${external.scope === 'unknown' ? 'unknown' : external.kind}`;
}
