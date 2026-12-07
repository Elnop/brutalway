import type { Crumb } from '#src/features/app/AppTypes.ts';

export function exportTitle(crumbs: Crumb[]): string {
  return crumbs.map((crumb) => crumb.label).join(' / ');
}
