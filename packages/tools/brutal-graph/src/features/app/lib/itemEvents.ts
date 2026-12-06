import type { ItemKey, SceneActions } from '#src/features/app/AppTypes.ts';

type Stoppable = { stopPropagation: () => void };

type ItemEvents = {
  onClick: (event: Stoppable) => void;
  onDoubleClick: (event: Stoppable) => void;
};

export function itemEvents(key: ItemKey, actions: SceneActions): ItemEvents {
  return {
    onClick: (event) => {
      event.stopPropagation();
      actions.onSelect(key);
    },
    onDoubleClick: (event) => {
      event.stopPropagation();
      actions.onEnter(key);
    },
  };
}
