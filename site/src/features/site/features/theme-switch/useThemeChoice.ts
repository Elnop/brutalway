import { useLayoutEffect, useSyncExternalStore } from 'react';
import {
  readThemeChoice,
  writeThemeChoice,
} from '@/features/site/features/theme-switch/themeStorage.ts';
import type { ThemeChoice } from '@/features/site/features/theme-switch/ThemeTypes.ts';

const listeners = new Set<() => void>();
let chosen: ThemeChoice | undefined;

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function clientChoice(): ThemeChoice {
  return chosen ?? readThemeChoice();
}

function serverChoice(): ThemeChoice {
  return 'system';
}

export function useThemeChoice(): { choice: ThemeChoice; choose: (choice: ThemeChoice) => void } {
  const choice = useSyncExternalStore(subscribe, clientChoice, serverChoice);
  useLayoutEffect(() => {
    if (choice === 'system') delete document.documentElement.dataset['theme'];
    else document.documentElement.dataset['theme'] = choice;
  }, [choice]);
  function choose(next: ThemeChoice): void {
    writeThemeChoice(next);
    chosen = next;
    for (const listener of listeners) listener();
  }
  return { choice, choose };
}
