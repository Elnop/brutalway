import type { RootNotice } from '#src/features/root/components/ComponentTypes.ts';
import { useNoticeState } from '#src/features/root/hooks/useNoticeState.ts';
import type { Route } from '#src/features/root/RootTypes.ts';
import { noticeOf } from '#src/features/root/lib/noticeOf.ts';
import { missingViewId, routeKey } from '#src/features/root/lib/routeKey.ts';

export function useRootNotice(route: Route<{ id: string }>): RootNotice {
  const state = useNoticeState(routeKey(route), missingViewId(route));
  return {
    notice: noticeOf(route, state.items, state.dismissedId),
    dismiss: state.dismiss,
    ignore: state.set,
  };
}
