import type { ThumbnailPoints } from '#src/features/app/AppTypes.ts';
import { extentOf } from '#src/features/app/lib/extentOf.ts';

export function thumbnailSize({ xs, ys }: ThumbnailPoints): number {
  return Math.max(extentOf(xs), extentOf(ys));
}
