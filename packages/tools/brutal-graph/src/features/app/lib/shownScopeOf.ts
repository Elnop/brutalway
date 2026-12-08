import type {
  ActiveLayer,
  ChangesOverlay,
  ShownScope,
  ViewState,
} from '#src/features/app/AppTypes.ts';
import type { sceneFocus } from '#src/features/app/lib/sceneFocus.ts';

type Surroundings = { focused: ReturnType<typeof sceneFocus>; layer: ActiveLayer | null };

export function shownScopeOf(
  overlay: ChangesOverlay | undefined,
  state: ViewState,
  { focused, layer }: Surroundings,
): ShownScope {
  return {
    focus: focused.focus,
    hideInactive: state.hideInactive,
    touchedKeys: overlay?.touchedKeys ?? null,
    selected: state.selected,
    layer,
    path: focused.path,
  };
}

export function focusPrunes(scope: ShownScope): boolean {
  return scope.hideInactive && scope.touchedKeys === null;
}
