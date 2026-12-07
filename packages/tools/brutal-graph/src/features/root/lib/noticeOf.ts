import {
  IGNORED_NOTICE_TITLE,
  UNAVAILABLE_VIEW_NOTICE_TITLE,
  UNKNOWN_VIEW_NOTICE_TITLE,
} from '#src/features/root/RootConfig.ts';
import type { Notice, Route } from '#src/features/root/RootTypes.ts';

export function noticeOf(
  route: Route<{ id: string }>,
  ignored: string[],
  dismissedId: string | null,
): Notice | null {
  if (route.kind === 'unknown' && route.id !== dismissedId) {
    return { title: UNKNOWN_VIEW_NOTICE_TITLE, items: [route.id] };
  }
  if (route.kind === 'unavailable' && route.id !== dismissedId) {
    return { title: UNAVAILABLE_VIEW_NOTICE_TITLE, items: [route.id] };
  }
  return ignored.length > 0 ? { title: IGNORED_NOTICE_TITLE, items: ignored } : null;
}
