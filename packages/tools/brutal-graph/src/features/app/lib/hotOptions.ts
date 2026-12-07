import type { LayerOptions } from '#src/features/app/AppTypes.ts';
import { hotMeasureOf, hotMeasureRecord, isHotMeasure } from '#src/features/app/lib/hotMeasure.ts';

const KEY = 'hot.measure';

function parsedRecord(record: Record<string, string[]>): Record<string, string[]> {
  const [value] = record[KEY] ?? [];
  return isHotMeasure(value) ? { [KEY]: [value] } : {};
}

export const hotOptions: LayerOptions = {
  parse: (record) => ({ state: parsedRecord(record), ignored: [] }),
  serialize: (state) => hotMeasureRecord(hotMeasureOf(state)),
};
