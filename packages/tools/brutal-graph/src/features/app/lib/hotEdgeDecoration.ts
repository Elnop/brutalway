import type { EdgeDecoration, LayerContext, VisibleEdge } from '#src/features/app/AppTypes.ts';
import { hotIntensity } from '#src/features/app/lib/hotIntensity.ts';
import { hotValues } from '#src/features/app/lib/hotValues.ts';

export function hotEdgeDecoration(context: LayerContext, edge: VisibleEdge): EdgeDecoration | null {
  const { couplingMax, folderKeys } = hotValues(context);
  if (!folderKeys.has(edge.a) || !folderKeys.has(edge.b)) {
    return null;
  }
  return {
    className: 'bg-edge-hot',
    intensity: hotIntensity(edge.n, couplingMax),
    text: String(edge.n),
  };
}
