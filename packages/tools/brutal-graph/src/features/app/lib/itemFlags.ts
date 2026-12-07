import type { ItemKey, SceneContext } from '#src/features/app/AppTypes.ts';

export function itemFlags(
  context: SceneContext,
  key: ItemKey,
): { selected: boolean; dim: boolean; match: boolean; onPath: boolean } {
  return {
    selected: context.selected === key,
    dim: context.held !== null && !context.held.has(key),
    match: context.matched.has(key),
    onPath: context.path?.nodes.has(key) === true,
  };
}
