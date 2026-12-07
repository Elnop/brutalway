import type { Capabilities, EntryPoint, ViewRef } from '#src/features/root/RootTypes.ts';
import { availableViews, hasCapabilities } from '#src/features/root/lib/availableViews.ts';

export function resolveEntryPoints(
  entries: EntryPoint[],
  views: ViewRef[],
  capabilities: Capabilities,
): EntryPoint[] {
  const known = new Set(availableViews(views, capabilities).map((view) => view.id));
  return entries.filter(
    (entry) => known.has(entry.view) && hasCapabilities(entry.requires, capabilities),
  );
}
