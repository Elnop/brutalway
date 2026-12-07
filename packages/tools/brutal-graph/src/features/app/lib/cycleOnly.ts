import type { ViewAction } from '#src/features/app/AppTypes.ts';

const KEY = 'cycles.only';
const ENABLED = '1';

export function cycleOnlyEnabled(layerState: Record<string, string[]>): boolean {
  return (layerState[KEY] ?? []).includes(ENABLED);
}

export function cycleOnlyRecord(enabled: boolean): Record<string, string[]> {
  return enabled ? { [KEY]: [ENABLED] } : {};
}

export function cycleOnlyAction(enable: boolean, clearSelection: boolean): ViewAction {
  return { type: 'layerState', key: KEY, values: enable ? [ENABLED] : [], clearSelection };
}
