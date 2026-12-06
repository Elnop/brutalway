import { isRecord } from '#src/features/analysis/lib/isRecord.ts';
import { EXPORT_CONDITIONS } from '#src/features/analysis/configs/ResolutionConfig.ts';
import { bestPatternMatch } from '#src/features/analysis/lib/bestPatternMatch.ts';

function firstTarget(values: unknown[]): string | null {
  for (const value of values) {
    const target = conditionalTarget(value);
    if (target !== null) {
      return target;
    }
  }
  return null;
}

function conditionalTarget(value: unknown): string | null {
  if (typeof value === 'string') {
    return value;
  }
  if (Array.isArray(value)) {
    return firstTarget(value);
  }
  if (isRecord(value)) {
    return firstTarget(
      EXPORT_CONDITIONS.filter((condition) => condition in value).map(
        (condition) => value[condition],
      ),
    );
  }
  return null;
}

export function mappedTarget(map: Record<string, unknown>, key: string): string | null {
  const match = bestPatternMatch(Object.keys(map), key);
  const target = match ? conditionalTarget(map[match.pattern]) : null;
  return match && target !== null ? target.replaceAll('*', match.captured) : null;
}
