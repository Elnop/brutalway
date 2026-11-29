import { readText } from '#src/features/stacks/lib/readText.ts';

export function fillText(name: string, values: Record<string, string>): string {
  return Object.entries(values).reduce(
    (text, [key, value]) => text.replaceAll(`{{${key}}}`, value),
    readText(name),
  );
}
