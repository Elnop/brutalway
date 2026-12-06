import type { PatternMatch } from '#src/features/analysis/types/ResolutionTypes.ts';

function starMatch(pattern: string, value: string): PatternMatch | null {
  const star = pattern.indexOf('*');
  if (star === -1 || star !== pattern.lastIndexOf('*')) {
    return null;
  }
  const prefix = pattern.slice(0, star);
  const suffix = pattern.slice(star + 1);
  if (
    value.length < prefix.length + suffix.length ||
    !value.startsWith(prefix) ||
    !value.endsWith(suffix)
  ) {
    return null;
  }
  return { pattern, captured: value.slice(prefix.length, value.length - suffix.length) };
}

export function bestPatternMatch(patterns: string[], value: string): PatternMatch | null {
  if (patterns.includes(value)) {
    return { pattern: value, captured: '' };
  }
  let best: PatternMatch | null = null;
  for (const pattern of patterns) {
    const match = starMatch(pattern, value);
    if (match && (!best || pattern.indexOf('*') > best.pattern.indexOf('*'))) {
      best = match;
    }
  }
  return best;
}
