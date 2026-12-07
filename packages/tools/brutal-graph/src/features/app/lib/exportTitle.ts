import type { Crumb } from '#src/features/app/AppTypes.ts';

export function exportTitle(crumbs: Crumb[], context?: string): string {
  const path = crumbs.map((crumb) => crumb.label).join(' / ');
  return context === undefined ? path : `${path} · ${context}`;
}
