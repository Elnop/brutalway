import { useSyncExternalStore } from 'react';
import { LANDING_WIDE_QUERY } from '#src/features/root/RootConfig.ts';

function query(): MediaQueryList | null {
  return typeof globalThis.matchMedia === 'function'
    ? globalThis.matchMedia(LANDING_WIDE_QUERY)
    : null;
}

function subscribe(notify: () => void): () => void {
  const media = query();
  media?.addEventListener('change', notify);
  return () => media?.removeEventListener('change', notify);
}

function snapshot(): boolean {
  return query()?.matches === true;
}

function serverSnapshot(): boolean {
  return false;
}

export function useWideViewport(): boolean {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot);
}
