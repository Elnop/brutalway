import {
  EXPORT_LEGEND_ROW,
  EXPORT_LEGEND_SWATCH_GAP,
} from '#src/features/app/configs/AppConfig.ts';
import type {
  ElementPaint,
  ExportFrame,
  LegendEntry,
  LegendPaint,
  LegendSlot,
  SvgDefs,
} from '#src/features/app/AppTypes.ts';
import { svgBox } from '#src/features/app/lib/svgBox.ts';
import { svgElement } from '#src/features/app/lib/svgElement.ts';
import { svgText } from '#src/features/app/lib/svgText.ts';

type LegendDrawing = { entries: LegendEntry[]; paint: LegendPaint; frame: ExportFrame };

type ItemPlace = { slot: LegendSlot; middle: number };

function itemMarkup(
  entry: LegendEntry,
  swatch: ElementPaint | null,
  context: { place: ItemPlace; paint: LegendPaint; defs: SvgDefs },
): string {
  const { slot, middle } = context.place;
  const swatchMarkup =
    swatch === null
      ? ''
      : svgElement(swatch, { x: slot.x, y: middle - swatch.h / 2 }, context.defs);
  const label = {
    text: entry.label,
    x: slot.x + (swatch?.w ?? 0) + EXPORT_LEGEND_SWATCH_GAP,
    y: middle,
  };
  return `${swatchMarkup}${svgText(label, context.paint.label)}`;
}

export function svgLegend({ entries, paint, frame }: LegendDrawing, defs: SvgDefs): string {
  if (entries.length === 0) {
    return '';
  }
  const band = { x: 0, y: frame.legendTop, w: frame.width, h: frame.legend.height };
  const items = entries.map((entry, index) => {
    const slot = frame.legend.slots[index];
    const middle = frame.legendTop + (slot?.y ?? 0) + EXPORT_LEGEND_ROW / 2;
    return slot === undefined
      ? ''
      : itemMarkup(entry, paint.swatches[index] ?? null, { place: { slot, middle }, paint, defs });
  });
  return `${svgBox(band, paint.frame, defs)}${items.join('')}`;
}
