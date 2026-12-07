import type { CompareSpec } from '#src/features/cli/CliTypes.ts';

export function parseCompareSpec(text: string): CompareSpec | { error: string } {
  const separator = text.indexOf('..');
  const base = separator === -1 ? text : text.slice(0, separator);
  const head = separator === -1 ? null : text.slice(separator + 2);
  if (base === '' || head === '') {
    return { error: `--compare expects <ref> or <base>..<head>, got "${text}"` };
  }
  return { base, head };
}
