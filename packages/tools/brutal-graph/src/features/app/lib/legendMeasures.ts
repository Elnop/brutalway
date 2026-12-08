import { EXPORT_LEGEND_CHAR } from '#src/features/app/configs/AppConfig.ts';
import type { LegendEntry, LegendMeasure, LegendPaint } from '#src/features/app/AppTypes.ts';

export function legendMeasures(entries: LegendEntry[], paint: LegendPaint): LegendMeasure[] {
  return entries.map((entry, index) => ({
    labelWidth: paint.labelWidths[index] ?? entry.label.length * EXPORT_LEGEND_CHAR,
    swatchWidth: paint.swatches[index]?.w ?? 0,
  }));
}
