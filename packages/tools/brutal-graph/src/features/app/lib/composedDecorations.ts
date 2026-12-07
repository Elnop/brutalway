import type { ActiveLayer, LayerDeclaration } from '#src/features/app/AppTypes.ts';
import { mergedBadge } from '#src/features/app/lib/mergedBadge.ts';
import { mergedDecoration } from '#src/features/app/lib/mergedDecoration.ts';

type Decorations = Pick<LayerDeclaration, 'nodeDecoration' | 'edgeDecoration' | 'folderBadge'>;

export function composedDecorations(overlay: ActiveLayer, active: ActiveLayer): Decorations {
  const first = overlay.layer;
  const second = active.layer;
  return {
    nodeDecoration: (_context, key) =>
      mergedDecoration(
        first.nodeDecoration?.(overlay.context, key) ?? null,
        second.nodeDecoration?.(active.context, key) ?? null,
      ),
    edgeDecoration: (_context, edge) =>
      mergedDecoration(
        first.edgeDecoration?.(overlay.context, edge) ?? null,
        second.edgeDecoration?.(active.context, edge) ?? null,
      ),
    folderBadge: (_context, key) =>
      mergedBadge(
        first.folderBadge?.(overlay.context, key) ?? null,
        second.folderBadge?.(active.context, key) ?? null,
      ),
  };
}
