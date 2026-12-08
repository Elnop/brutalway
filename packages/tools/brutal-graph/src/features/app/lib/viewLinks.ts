import type { HotMeasure, LayerContext } from '#src/features/app/AppTypes.ts';
import { formatFragment } from '#src/shared/fragment-format/lib/formatFragment.ts';

const SIMPLE_VIEW = 'simple';
const CYCLES_VIEW = 'cycles';
const HOT_VIEW = 'hot';
const DEFAULT_MEASURE: HotMeasure = 'in';

function testsRecord(hideTests: boolean): Record<string, string[]> {
  return hideTests ? {} : { tests: ['1'] };
}

export function isSimpleView(context: LayerContext): boolean {
  return context.view === SIMPLE_VIEW;
}

export function cyclesViewLink(hideTests: boolean): string {
  return formatFragment(CYCLES_VIEW, testsRecord(hideTests));
}

export function hotViewLink(measure: HotMeasure, hideTests: boolean): string {
  const measureRecord = measure === DEFAULT_MEASURE ? {} : { measure: [measure] };
  return formatFragment(HOT_VIEW, { ...measureRecord, ...testsRecord(hideTests) });
}
