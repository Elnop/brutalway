import { useEffect, useRef } from 'react';
import type { LinkSync, SyncMemory } from '#src/features/app/AppTypes.ts';
import { nextMemory } from '#src/features/app/lib/nextMemory.ts';

export function useLinkSync(sync: LinkSync): void {
  const memory = useRef<SyncMemory>({ revision: null, last: null, appliedOver: null });
  const { link, graph, state, dispatch } = sync;
  useEffect(() => {
    if (link !== undefined) {
      memory.current = nextMemory(memory.current, link, { link, graph, state, dispatch });
    }
  }, [link, graph, state, dispatch]);
}
