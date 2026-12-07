import type { HotMeasure, LayerContext, LegendEntry } from '#src/features/app/AppTypes.ts';
import { hotMeasureOf } from '#src/features/app/lib/hotMeasure.ts';
import { hotValues } from '#src/features/app/lib/hotValues.ts';

const MEASURE_LABELS: Record<HotMeasure, string> = {
  in: 'importé par',
  out: 'importe',
  both: 'importé par + importe',
};
const LINK_LABEL = 'imports entre dossiers (chiffre sur le lien)';

export function hotLegend(context: LayerContext): LegendEntry[] {
  const { max, couplingMax } = hotValues(context);
  if (max === 0) {
    return [];
  }
  const measure = MEASURE_LABELS[hotMeasureOf(context.layerState)];
  return [
    {
      label: `${measure} : faible → fort (max ${max})`,
      swatch: 'bg-swatch-hot',
    },
    ...(couplingMax === 0 ? [] : [{ label: LINK_LABEL, swatch: 'bg-swatch-hot-link' }]),
  ];
}
