import type { ItemKey, SceneActions } from '#src/features/app/AppTypes.ts';

type Stoppable = { stopPropagation: () => void };

type KeyPress = Stoppable & { key: string; preventDefault: () => void };

type ItemEvents = {
  onClick: (event: Stoppable) => void;
  onDoubleClick: (event: Stoppable) => void;
  onKeyDown: (event: KeyPress) => void;
};

export function itemEvents(key: ItemKey, actions: SceneActions, root = false): ItemEvents {
  return {
    onClick: (event) => {
      event.stopPropagation();
      actions.onSelect(key);
    },
    onDoubleClick: (event) => {
      event.stopPropagation();
      actions.onEnter(key);
    },
    onKeyDown: (event) => {
      if (event.key === 'Enter' && !root && !key.startsWith('f:')) {
        event.preventDefault();
        event.stopPropagation();
        actions.onEnter(key);
      }
    },
  };
}
