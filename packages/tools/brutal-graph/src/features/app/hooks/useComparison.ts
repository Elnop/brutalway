import { useEffect, useRef, useState } from 'react';
import type { ComparisonCapabilities, ComparisonOutcome } from '#src/features/app/AppTypes.ts';
import { outcomeOf } from '#src/features/app/lib/outcomeOf.ts';
import { sourceKey } from '#src/features/app/lib/sourceKey.ts';
import type { ComparisonSource } from '#src/shared/graph-format/GraphTypes.ts';

type Loaded = { key: string; outcome: ComparisonOutcome };

type Loader = ComparisonCapabilities['loadComparison'];

export function useComparison(source: ComparisonSource, load: Loader): ComparisonOutcome | null {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const latest = useRef({ source, load });
  const key = sourceKey(source);
  useEffect(() => {
    latest.current = { source, load };
  });
  useEffect(() => {
    const controller = new AbortController();
    void outcomeOf(latest.current.load, latest.current.source, controller.signal).then(
      (outcome) => {
        if (!controller.signal.aborted) {
          setLoaded({ key, outcome });
        }
      },
    );
    return () => controller.abort();
  }, [key]);
  return loaded?.key === key ? loaded.outcome : null;
}
