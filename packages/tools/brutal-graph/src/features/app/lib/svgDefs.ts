import type { SvgDefs } from '#src/features/app/AppTypes.ts';

export function newSvgDefs(): SvgDefs {
  return { gradients: new Map(), arrows: new Map() };
}

function idOf(registry: Map<string, string>, key: string, prefix: string): string {
  const known = registry.get(key);
  if (known !== undefined) {
    return known;
  }
  const id = `${prefix}-${registry.size}`;
  registry.set(key, id);
  return id;
}

export function gradientId(defs: SvgDefs, colors: [string, string]): string {
  return idOf(defs.gradients, colors.join('|'), 'bg-gradient');
}

export function arrowId(defs: SvgDefs, color: string): string {
  return idOf(defs.arrows, color, 'bg-arrow');
}
