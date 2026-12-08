import type { TrailModel } from '#src/features/app/AppTypes.ts';

export function focusTrail(project: string, view: string): TrailModel {
  return { crumbs: [{ path: '', label: `${project} › ${view}`, current: true }] };
}
