import type { ViewAction } from '#src/features/app/AppTypes.ts';

export function escapeTargetAction(picking: boolean): ViewAction {
  return picking ? { type: 'pick', open: false } : { type: 'target', file: null };
}
