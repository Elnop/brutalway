import type { ReactElement } from 'react';
import type { SceneActions, SceneBox } from '#src/features/app/AppTypes.ts';
import { itemEvents } from '#src/features/app/lib/itemEvents.ts';

type FolderBoxProps = { box: SceneBox; actions: SceneActions };

function flagsOf(box: SceneBox): string {
  const shown = `${box.dim ? ' bg-dim' : ''}${box.selected ? ' bg-selected' : ''}`;
  return `${shown}${box.match ? ' bg-match' : ''}`;
}

function BoxHead({ box, actions }: FolderBoxProps): ReactElement {
  return (
    <button
      type="button"
      title={box.headTitle}
      aria-pressed={box.selected}
      className={`bg-box-head bg-mono${box.root ? ' bg-box-head-root' : ''}${flagsOf(box)}`}
      style={{ left: box.rect.x, top: box.rect.y, width: box.rect.w }}
      {...itemEvents(box.key, actions, box.root)}
    >
      <span className="bg-ellipsis">{box.label}</span>
      <span className="bg-box-count">{box.count}</span>
    </button>
  );
}

export function FolderBox({ box, actions }: FolderBoxProps): ReactElement {
  const { rect } = box;
  return (
    <>
      <button
        type="button"
        title={box.title}
        aria-pressed={box.selected}
        className={`bg-box bg-box-fill-${box.fill}${flagsOf(box)}`}
        style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
        {...itemEvents(box.key, actions, box.root)}
      />
      <BoxHead box={box} actions={actions} />
    </>
  );
}
