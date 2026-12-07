import type {
  ActiveLayer,
  EdgeDecoration,
  FolderBadge,
  ItemKey,
  NodeDecoration,
  VisibleEdge,
} from '#src/features/app/AppTypes.ts';

export function nodeDecorationOf(active: ActiveLayer | null, key: ItemKey): NodeDecoration | null {
  return active?.layer.nodeDecoration?.(active.context, key) ?? null;
}

export function folderBadgeOf(active: ActiveLayer | null, key: ItemKey): FolderBadge | null {
  return active?.layer.folderBadge?.(active.context, key) ?? null;
}

export function edgeDecorationOf(
  active: ActiveLayer | null,
  edge: VisibleEdge,
): EdgeDecoration | null {
  return active?.layer.edgeDecoration?.(active.context, edge) ?? null;
}
