import {
  EXTERNAL_FILTERS,
  EXTERNAL_KINDS,
  EXTERNALS_SWITCH,
} from '#src/features/app/configs/AppConfig.ts';
import type { ExternalFilter, ExternalsControl } from '#src/features/app/AppTypes.ts';

function filterOf(shown: readonly string[], kind: string): ExternalFilter {
  const checked = shown.includes(kind);
  const text = EXTERNAL_FILTERS[kind] ?? { label: kind, hint: '' };
  return {
    kind,
    label: text.label,
    hint: text.hint,
    checked,
    action: {
      type: 'externals',
      kinds: checked ? shown.filter((other) => other !== kind) : [...shown, kind],
    },
  };
}

export function externalsControl(shown: readonly string[]): ExternalsControl {
  const checked = shown.length > 0;
  return {
    ...EXTERNALS_SWITCH,
    checked,
    action: { type: 'externals', kinds: checked ? [] : [...EXTERNAL_KINDS] },
    filters: EXTERNAL_KINDS.map((kind) => filterOf(shown, kind)),
  };
}
