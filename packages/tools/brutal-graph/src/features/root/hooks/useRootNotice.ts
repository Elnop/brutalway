import { useCallback, useState } from 'react';
import type { RootNotice } from '#src/features/root/components/ComponentTypes.ts';
import type { Route } from '#src/features/root/RootTypes.ts';
import { noticeOf } from '#src/features/root/lib/noticeOf.ts';

export function useRootNotice(route: Route<{ id: string }>): RootNotice {
  const [ignored, setIgnored] = useState<string[]>([]);
  const [dismissedUnknown, setDismissedUnknown] = useState<string | null>(null);
  const dismiss = useCallback(() => {
    setIgnored([]);
    setDismissedUnknown(route.kind === 'unknown' ? route.id : null);
  }, [route]);
  return { notice: noticeOf(route, ignored, dismissedUnknown), dismiss, ignore: setIgnored };
}
