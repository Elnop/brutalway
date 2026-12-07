import type { RootNotice } from '#src/features/root/components/ComponentTypes.ts';
import { useMissingMemory } from '#src/features/root/hooks/useMissingMemory.ts';
import { useNoticeState } from '#src/features/root/hooks/useNoticeState.ts';
import type { Route } from '#src/features/root/RootTypes.ts';
import { shownRoute } from '#src/features/root/lib/missingRoute.ts';
import { noticeOf } from '#src/features/root/lib/noticeOf.ts';
import { missingViewId, routeKey } from '#src/features/root/lib/routeKey.ts';

export function useRootNotice(
  route: Route<{ id: string }>,
  replace: (fragment: string) => void,
): RootNotice {
  const { remembered, forget } = useMissingMemory(route, replace);
  const shown = shownRoute(route, remembered);
  const state = useNoticeState({
    routeId: routeKey(route),
    missingId: missingViewId(shown),
    onDismiss: forget,
  });
  return {
    notice: noticeOf(shown, state.items, state.dismissedId),
    dismiss: state.dismiss,
    ignore: state.set,
  };
}
