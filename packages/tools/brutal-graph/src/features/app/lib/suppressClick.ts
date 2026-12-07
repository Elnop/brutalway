import type { PointerLive } from '#src/features/app/AppTypes.ts';

export function suppressClick(live: PointerLive): void {
  live.dragged = true;
  setTimeout(() => {
    live.dragged = false;
  }, 0);
}
