import type { EdgeDecoration, LayerContext, VisibleEdge } from '#src/features/app/AppTypes.ts';
import { hotCouplingKey } from '#src/features/app/lib/hotCouplings.ts';
import { hotIntensity } from '#src/features/app/lib/hotIntensity.ts';
import { hotValues } from '#src/features/app/lib/hotValues.ts';

export function hotEdgeDecoration(context: LayerContext, edge: VisibleEdge): EdgeDecoration | null {
  const { couplingMax, couplings } = hotValues(context);
  const coupling = couplings.get(hotCouplingKey(edge));
  if (coupling === undefined) {
    return null;
  }
  return {
    className: 'bg-edge-hot',
    intensity: hotIntensity(coupling.value, couplingMax),
    ...(coupling.label === null ? {} : { text: coupling.label }),
  };
}
