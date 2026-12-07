import type { ItemKey, LayerContext, NodeDecoration } from '#src/features/app/AppTypes.ts';
import { hotIntensity } from '#src/features/app/lib/hotIntensity.ts';
import { hotValues } from '#src/features/app/lib/hotValues.ts';

export function hotNodeDecoration(context: LayerContext, key: ItemKey): NodeDecoration | null {
  const { max, nodes } = hotValues(context);
  const value = nodes.get(key) ?? 0;
  return value > 0 ? { className: 'bg-hot', intensity: hotIntensity(value, max) } : null;
}
