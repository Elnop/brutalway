import type { PresetName } from '#src/shared/features/stack/StackTypes.ts';

const PRESET_NAMES: string[] = ['recommended', 'minimal', 'complete'] satisfies PresetName[];

export function isPresetName(value: string): value is PresetName {
	return PRESET_NAMES.includes(value);
}
