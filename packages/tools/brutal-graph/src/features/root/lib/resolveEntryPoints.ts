import type { Capabilities, EntryPoint, ViewRef } from '#src/features/root/RootTypes.ts';
import { availableViews, hasCapabilities } from '#src/features/root/lib/availableViews.ts';

function offersLayer(entry: EntryPoint, view: ViewRef | undefined): boolean {
  const layer = entry.state['layer'];
  return layer === undefined || view?.layers?.includes(layer) === true;
}

export function resolveEntryPoints(
  entries: EntryPoint[],
  views: ViewRef[],
  capabilities: Capabilities,
): EntryPoint[] {
  const known = new Map(availableViews(views, capabilities).map((view) => [view.id, view]));
  return entries.filter(
    (entry) =>
      known.has(entry.view) &&
      offersLayer(entry, known.get(entry.view)) &&
      hasCapabilities(entry.requires, capabilities),
  );
}
