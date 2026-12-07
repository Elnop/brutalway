import { useEffect, useRef } from 'react';
import type { LinkSync, SyncMemory } from '#src/features/app/AppTypes.ts';
import { nextMemory } from '#src/features/app/lib/nextMemory.ts';

export function useLinkSync(sync: LinkSync): void {
  const memory = useRef<SyncMemory>({ revision: null, last: null, appliedOver: null });
  useEffect(() => {
    if (sync.link !== undefined) {
      memory.current = nextMemory(memory.current, sync.link, sync);
    }
  }, [sync]);
}
