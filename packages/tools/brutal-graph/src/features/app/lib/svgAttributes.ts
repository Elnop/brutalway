import type { SvgAttributes } from '#src/features/app/AppTypes.ts';
import { xmlEscape } from '#src/features/app/lib/xmlEscape.ts';

export function svgAttributes(attributes: SvgAttributes): string {
  return Object.entries(attributes)
    .filter(([, value]) => value !== null && value !== undefined)
    .map(([name, value]) => ` ${name}="${xmlEscape(String(value))}"`)
    .join('');
}
