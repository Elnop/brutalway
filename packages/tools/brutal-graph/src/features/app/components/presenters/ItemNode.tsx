import type { ReactElement } from 'react';
import type { FolderBadge, SceneActions, SceneNode } from '#src/features/app/AppTypes.ts';
import { decorationClass, decorationStyle } from '#src/features/app/lib/decorationView.ts';
import { itemEvents } from '#src/features/app/lib/itemEvents.ts';

type ItemNodeProps = { node: SceneNode; actions: SceneActions };

function classOf(node: SceneNode): string {
  const role = node.role === null ? '' : ` bg-role-${node.role}`;
  const shown = `${node.dim ? ' bg-dim' : ''}${node.selected ? ' bg-selected' : ''}`;
  const flags = `${shown}${node.match ? ' bg-match' : ''}${node.onPath ? ' bg-on-path' : ''}`;
  const variant = node.variant === null ? '' : ` bg-node-${node.variant}`;
  const decoration = decorationClass(node.decoration);
  return `bg-node bg-node-${node.kind}${variant} bg-mono${role}${flags}${decoration}`;
}

type NodeBadgeProps = { badge: FolderBadge };

function NodeBadge({ badge }: NodeBadgeProps): ReactElement {
  return (
    <span className={`bg-node-badge${decorationClass(badge)}`} style={decorationStyle(badge)}>
      {badge.text}
    </span>
  );
}

function styleOf(node: SceneNode): Record<string, number> {
  const { rect } = node;
  return {
    left: rect.x,
    top: rect.y,
    width: rect.w,
    height: rect.h,
    ...decorationStyle(node.decoration),
  };
}

export function ItemNode({ node, actions }: ItemNodeProps): ReactElement {
  return (
    <button
      type="button"
      title={node.title}
      aria-pressed={node.selected}
      className={classOf(node)}
      style={styleOf(node)}
      {...itemEvents(node.key, actions)}
    >
      <span className="bg-node-line">
        {node.folder && <FolderIcon />}
        <span className="bg-ellipsis bg-node-label">{node.label}</span>
        <span className="bg-node-meta">{node.meta}</span>
        {node.badge !== null && <NodeBadge badge={node.badge} />}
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
