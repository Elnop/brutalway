import { DEFAULT_BUDGET, DEFAULT_DEPTH, DEPTHS } from '#src/features/app/configs/AppConfig.ts';
import type { Depth, Parsed, UrlViewState } from '#src/features/app/AppTypes.ts';
import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';
import { parseBudgetInput } from '#src/features/app/lib/budgetSetting.ts';
import { firstOf, ignoredWhen } from '#src/features/app/lib/fragmentValue.ts';

type Settings = Pick<UrlViewState, 'depth' | 'hideTests' | 'hideInactive' | 'budget'>;

function parseFlag(record: FragmentRecord, key: string): Parsed<boolean> {
  const { value, extra } = firstOf(record, key);
  return { patch: value === '1', ignored: [...ignoredWhen(value !== '1', key, value), ...extra] };
}

function parseDepth(record: FragmentRecord): Parsed<Depth> {
  const { value, extra } = firstOf(record, 'depth');
  const depth = DEPTHS.find((candidate) => String(candidate) === value);
  return {
    patch: depth ?? DEFAULT_DEPTH,
    ignored: [...ignoredWhen(depth === undefined, 'depth', value), ...extra],
  };
}

function parseItems(record: FragmentRecord): Parsed<number | null> {
  const { value, extra } = firstOf(record, 'items');
  const budget = value === 'auto' ? null : parseBudgetInput(value ?? '');
  const usable = value === null ? false : value === 'auto' || budget !== null;
  return {
    patch: usable ? budget : DEFAULT_BUDGET,
    ignored: [...ignoredWhen(!usable, 'items', value), ...extra],
  };
}

export function parseSettings(record: FragmentRecord): Parsed<Settings> {
  const depth = parseDepth(record);
  const tests = parseFlag(record, 'tests');
  const inactive = parseFlag(record, 'inactive');
  const items = parseItems(record);
  return {
    patch: {
      depth: depth.patch,
      hideTests: !tests.patch,
      hideInactive: inactive.patch,
      budget: items.patch,
    },
    ignored: [...depth.ignored, ...tests.ignored, ...inactive.ignored, ...items.ignored],
  };
}
