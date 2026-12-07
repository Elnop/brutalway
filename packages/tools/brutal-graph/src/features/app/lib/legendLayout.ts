import {
  EXPORT_LEGEND_CHAR,
  EXPORT_LEGEND_GAP,
  EXPORT_LEGEND_PAD,
  EXPORT_LEGEND_ROW,
  EXPORT_LEGEND_SWATCH_GAP,
} from '#src/features/app/AppConfig.ts';
import type { LegendLayout, LegendMeasure, LegendSlot } from '#src/features/app/AppTypes.ts';

type Cursor = { x: number; row: number };

function entryWidth(measure: LegendMeasure): number {
  return measure.swatchWidth + EXPORT_LEGEND_SWATCH_GAP + measure.label.length * EXPORT_LEGEND_CHAR;
}

export function legendLayout(measures: LegendMeasure[], width: number): LegendLayout {
  const right = width - EXPORT_LEGEND_PAD;
  const cursor: Cursor = { x: EXPORT_LEGEND_PAD, row: 0 };
  const slots = measures.map((measure): LegendSlot => {
    const size = entryWidth(measure);
    if (cursor.x > EXPORT_LEGEND_PAD && cursor.x + size > right) {
      cursor.x = EXPORT_LEGEND_PAD;
      cursor.row += 1;
    }
    const slot = { x: cursor.x, y: EXPORT_LEGEND_PAD + cursor.row * EXPORT_LEGEND_ROW };
    cursor.x += size + EXPORT_LEGEND_GAP;
    return slot;
  });
  const height =
    measures.length === 0 ? 0 : 2 * EXPORT_LEGEND_PAD + (cursor.row + 1) * EXPORT_LEGEND_ROW;
  return { slots, height };
}
