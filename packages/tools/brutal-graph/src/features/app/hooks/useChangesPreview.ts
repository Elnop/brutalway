import { useEffect, useRef, useState } from 'react';
import type { ChangesPreviewState, ComparisonCapabilities } from '#src/features/app/AppTypes.ts';
import { cachedChangesPreview } from '#src/features/app/lib/cachedChangesPreview.ts';

type Load = ComparisonCapabilities['loadComparison'];

const LOADING: ChangesPreviewState = { status: 'loading' };

export function useChangesPreview(load: Load): ChangesPreviewState {
  const [state, setState] = useState<ChangesPreviewState>(LOADING);
  const latest = useRef(load);
  useEffect(() => {
    latest.current = load;
  });
  useEffect(() => {
    const controller = new AbortController();
    void cachedChangesPreview(latest.current, controller.signal).then((outcome) => {
      if (!controller.signal.aborted) {
        setState(outcome);
      }
    });
    return () => controller.abort();
  }, []);
  return state;
}
