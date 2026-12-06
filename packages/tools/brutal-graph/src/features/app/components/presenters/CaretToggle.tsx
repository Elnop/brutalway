import type { ReactElement } from 'react';
import type { SceneActions, SceneCaret } from '#src/features/app/AppTypes.ts';

type CaretToggleProps = { caret: SceneCaret; actions: SceneActions };

export function CaretToggle({ caret, actions }: CaretToggleProps): ReactElement {
  return (
    <button
      type="button"
      aria-label={caret.label}
      aria-expanded={caret.open}
      title={caret.label}
      className={`bg-caret${caret.selected ? ' bg-selected' : ''}`}
      style={{ left: caret.x, top: caret.y }}
      onClick={(event) => {
        event.stopPropagation();
        if (caret.open) {
          actions.onCollapse(caret.path);
        } else {
          actions.onExpand(caret.path);
        }
      }}
      onDoubleClick={(event) => event.stopPropagation()}
    >
      {caret.open ? '▾' : '▸'}
    </button>
  );
}
