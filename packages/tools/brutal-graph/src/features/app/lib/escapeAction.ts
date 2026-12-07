import type { ViewAction } from '#src/features/app/AppTypes.ts';

export function escapeAction(key: string): ViewAction | null {
  return key === 'Escape' ? { type: 'settings', open: false } : null;
}
