import type { SceneActions } from '#src/features/app/AppTypes.ts';

export function backdropActions(): SceneActions {
  return {
    onSelect: () => undefined,
    onEnter: () => undefined,
    onExpand: () => undefined,
    onCollapse: () => undefined,
  };
}
