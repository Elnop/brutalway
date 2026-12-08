import { CHANGES_VIEW_ID, INACTIVE_TEXTS } from '#src/features/app/configs/AppConfig.ts';
import type { InactiveText, LayerScope } from '#src/features/app/AppTypes.ts';

export function inactiveHiddenByDefault(scope: LayerScope): boolean {
  return scope.view === CHANGES_VIEW_ID;
}

export function inactiveValues(hideInactive: boolean, scope: LayerScope): string[] {
  const hiddenByDefault = inactiveHiddenByDefault(scope);
  if (hideInactive === hiddenByDefault) {
    return [];
  }
  return [hiddenByDefault ? '0' : '1'];
}

export function inactiveText(scope: LayerScope): InactiveText {
  return inactiveHiddenByDefault(scope) ? INACTIVE_TEXTS.changes : INACTIVE_TEXTS.focus;
}
