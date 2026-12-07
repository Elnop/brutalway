import type { HotMeasure, ViewAction } from '#src/features/app/AppTypes.ts';

const KEY = 'hot.measure';
const DEFAULT_MEASURE: HotMeasure = 'in';

export function isHotMeasure(value: string | undefined): value is HotMeasure {
  return value === 'in' || value === 'out' || value === 'both';
}

export function hotMeasureOf(layerState: Record<string, string[]>): HotMeasure {
  const [value] = layerState[KEY] ?? [];
  return isHotMeasure(value) ? value : DEFAULT_MEASURE;
}

export function hotMeasureRecord(measure: HotMeasure): Record<string, string[]> {
  return measure === DEFAULT_MEASURE ? {} : { [KEY]: [measure] };
}

export function hotMeasureAction(measure: HotMeasure): ViewAction {
  return {
    type: 'layerState',
    key: KEY,
    values: measure === DEFAULT_MEASURE ? [] : [measure],
  };
}
