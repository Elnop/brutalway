import type { ChangesPreviewState, ComparisonCapabilities } from '#src/features/app/AppTypes.ts';
import { changesPreviewOutcome } from '#src/features/app/lib/changesPreviewOutcome.ts';

type Load = ComparisonCapabilities['loadComparison'];

const loads = new WeakMap<Load, Promise<ChangesPreviewState>>();
const settled = new WeakSet<Promise<ChangesPreviewState>>();

export function cachedChangesPreview(
  load: Load,
  signal: AbortSignal,
): Promise<ChangesPreviewState> {
  const known = loads.get(load);
  if (known !== undefined) {
    return known;
  }
  const fresh = changesPreviewOutcome(load, signal);
  loads.set(load, fresh);
  void fresh.then(() => settled.add(fresh));
  signal.addEventListener('abort', () => {
    if (loads.get(load) === fresh && !settled.has(fresh)) {
      loads.delete(load);
    }
  });
  return fresh;
}
