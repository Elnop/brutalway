import {
  CYCLES_VIEW_ID,
  HOT_VIEW_ID,
  SIMPLE_VIEW_ID,
} from '#src/features/app/configs/ViewsConfig.ts';
import type { HotMeasure, LayerContext } from '#src/features/app/AppTypes.ts';
import { formatFragment } from '#src/shared/fragment-format/lib/formatFragment.ts';

const DEFAULT_MEASURE: HotMeasure = 'in';

function testsRecord(hideTests: boolean): Record<string, string[]> {
  return hideTests ? {} : { tests: ['1'] };
}

export function isSimpleView(context: LayerContext): boolean {
  return context.view === SIMPLE_VIEW_ID;
}

export function cyclesViewLink(hideTests: boolean): string {
  return formatFragment(CYCLES_VIEW_ID, testsRecord(hideTests));
}

export function hotViewLink(measure: HotMeasure, hideTests: boolean): string {
  const measureRecord = measure === DEFAULT_MEASURE ? {} : { measure: [measure] };
  return formatFragment(HOT_VIEW_ID, { ...measureRecord, ...testsRecord(hideTests) });
}
