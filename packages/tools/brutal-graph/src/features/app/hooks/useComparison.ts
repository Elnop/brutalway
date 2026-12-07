import { useEffect, useRef, useState } from 'react';
import type { ComparisonOutcome } from '#src/features/app/AppTypes.ts';
import { outcomeOf } from '#src/features/app/lib/outcomeOf.ts';
import { sourceKey } from '#src/features/app/lib/sourceKey.ts';
import type { Comparison, ComparisonSource } from '#src/shared/graph-format/GraphTypes.ts';

type Loaded = { key: string; outcome: ComparisonOutcome };

type Loader = (source: ComparisonSource) => Promise<Comparison>;

export function useComparison(source: ComparisonSource, load: Loader): ComparisonOutcome | null {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const latest = useRef({ source, load });
  const key = sourceKey(source);
  useEffect(() => {
    latest.current = { source, load };
  });
  useEffect(() => {
    let live = true;
    void outcomeOf(latest.current.load, latest.current.source).then((outcome) => {
      if (live) {
        setLoaded({ key, outcome });
      }
    });
    return () => {
      live = false;
    };
  }, [key]);
  return loaded?.key === key ? loaded.outcome : null;
}
