import type { HistoryMode } from '#src/features/root/RootTypes.ts';
import { historyWrite } from '#src/features/root/lib/historyWrite.ts';

export function writeLocation(mode: HistoryMode, fragment: string): void {
  historyWrite(window.history, window.location.hash, mode, fragment);
}
