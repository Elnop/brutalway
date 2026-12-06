import type { LiveView, View } from '#src/features/app/AppTypes.ts';
import { dotSize } from '#src/features/app/lib/dotSize.ts';

export function showView(live: LiveView, view: View, commitAfter: number | null): void {
  live.view = view;
  clearTimeout(live.timer);
  live.timer = undefined;
  if (commitAfter === 0) {
    live.setView(view);
    return;
  }
  const dot = `${dotSize(view.zoom)}px`;
  live.stage.current?.style.setProperty(
    'transform',
    `translate(${view.panX}px, ${view.panY}px) scale(${view.zoom})`,
  );
  live.viewport.current?.style.setProperty('background-position', `${view.panX}px ${view.panY}px`);
  live.viewport.current?.style.setProperty('background-size', `${dot} ${dot}`);
  if (commitAfter !== null) {
    live.timer = setTimeout(() => showView(live, live.view, 0), commitAfter);
  }
}
