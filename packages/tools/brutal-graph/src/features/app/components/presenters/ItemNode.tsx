import type { ReactElement } from 'react';
import type { SceneActions, SceneNode } from '#src/features/app/AppTypes.ts';
import { itemEvents } from '#src/features/app/lib/itemEvents.ts';

type ItemNodeProps = { node: SceneNode; actions: SceneActions };

export function ItemNode({ node, actions }: ItemNodeProps): ReactElement {
  const { rect } = node;
  const role = node.role === null ? '' : ` bg-role-${node.role}`;
  const shown = `${node.dim ? ' bg-dim' : ''}${node.selected ? ' bg-selected' : ''}`;
  const flags = `${shown}${node.match ? ' bg-match' : ''}`;
  return (
    <button
      type="button"
      title={node.title}
      aria-pressed={node.selected}
      className={`bg-node bg-node-${node.kind} bg-mono${role}${flags}`}
      style={{ left: rect.x, top: rect.y, width: rect.w, height: rect.h }}
      {...itemEvents(node.key, actions)}
    >
      <span className="bg-node-line">
        {node.folder && <FolderIcon />}
        <span className="bg-ellipsis bg-node-label">{node.label}</span>
        <span className="bg-node-meta">{node.meta}</span>
      </span>
      {node.sub !== null && <span className="bg-node-sub">{node.sub}</span>}
    </button>
  );
}

function FolderIcon(): ReactElement {
  return (
    <svg
      aria-hidden="true"
      width="14"
      height="12"
      viewBox="0 0 14 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className="bg-icon"
    >
      <path d="M1 2h4l1.5 1.5H13V11H1z" />
    </svg>
  );
}
