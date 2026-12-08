import { THUMBNAIL_MARGIN_SHARE, THUMBNAIL_PAD } from '#src/features/app/configs/AppConfig.ts';
import type { RingDrawing, ThumbnailFrame } from '#src/features/app/AppTypes.ts';
import { extentOf } from '#src/features/app/lib/extentOf.ts';
import { thumbnailPoints } from '#src/features/app/lib/thumbnailPoints.ts';
import { thumbnailRadius } from '#src/features/app/lib/thumbnailRadius.ts';
import { thumbnailSize } from '#src/features/app/lib/thumbnailSize.ts';

export function thumbnailFrame(drawing: RingDrawing): ThumbnailFrame {
  const points = thumbnailPoints(drawing);
  const radius = thumbnailRadius(thumbnailSize(points), drawing.nodes.length);
  const pad = Math.max(THUMBNAIL_PAD, thumbnailSize(points) * THUMBNAIL_MARGIN_SHARE) + radius;
  const origin = [Math.min(...points.xs) - pad, Math.min(...points.ys) - pad];
  const span = [extentOf(points.xs) + 2 * pad, extentOf(points.ys) + 2 * pad];
  return { viewBox: [...origin, ...span].join(' '), radius };
}
