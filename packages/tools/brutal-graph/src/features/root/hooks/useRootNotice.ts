import { useCallback, useEffect, useState } from 'react';
import { LANDING_FRAGMENT } from '#src/features/root/RootConfig.ts';
import type { RootNotice } from '#src/features/root/components/ComponentTypes.ts';
import { useNoticeState } from '#src/features/root/hooks/useNoticeState.ts';
import type { MissingRoute, Route } from '#src/features/root/RootTypes.ts';
import { isMissing, rememberedMissing, shownRoute } from '#src/features/root/lib/missingRoute.ts';
import { noticeOf } from '#src/features/root/lib/noticeOf.ts';
import { missingViewId, routeKey } from '#src/features/root/lib/routeKey.ts';

export function useRootNotice(
  route: Route<{ id: string }>,
  replace: (fragment: string) => void,
): RootNotice {
  const onMissing = useCallback(() => replace(LANDING_FRAGMENT), [replace]);
  const [remembered, setRemembered] = useState<MissingRoute | null>(null);
  useEffect(() => {
    setRemembered((previous) => rememberedMissing(route, previous));
    if (isMissing(route)) {
      onMissing();
    }
  }, [route, onMissing]);
  const shown = shownRoute(route, remembered);
  const state = useNoticeState(routeKey(route), missingViewId(shown));
  return {
    notice: noticeOf(shown, state.items, state.dismissedId),
    dismiss: () => {
      state.dismiss();
      setRemembered(null);
    },
    ignore: state.set,
  };
}
