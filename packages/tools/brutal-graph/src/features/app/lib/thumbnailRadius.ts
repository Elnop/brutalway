import {
  RING_NODE_RADIUS,
  THUMBNAIL_CROWD_SHARE,
  THUMBNAIL_NODE_SHARE,
} from '#src/features/app/configs/AppConfig.ts';

export function thumbnailRadius(size: number, count: number): number {
  const crowded = (size * THUMBNAIL_CROWD_SHARE) / count;
  return Math.max(RING_NODE_RADIUS, Math.min(size * THUMBNAIL_NODE_SHARE, crowded));
}
