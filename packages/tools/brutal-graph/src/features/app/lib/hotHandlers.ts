import type {
  FocusTarget,
  HotActions,
  HotBinding,
  ViewAction,
} from '#src/features/app/AppTypes.ts';
import { applyOutcome } from '#src/features/app/lib/applyOutcome.ts';
import { focusInfoAction } from '#src/features/app/lib/focusInfoAction.ts';
import { hotAction } from '#src/features/app/lib/hotAction.ts';
import { hotDrawnFiles } from '#src/features/app/lib/hotDrawnFiles.ts';
import { hotIntent } from '#src/features/app/lib/hotIntent.ts';
import { hotJump } from '#src/features/app/lib/hotJump.ts';

export function hotHandlers(app: FocusTarget, binding: HotBinding): HotActions {
  const drawn = hotDrawnFiles(binding.model);
  const jump = hotJump(app.graph, binding.state, binding.model);
  return {
    onInfo: (action: ViewAction) => {
      const intent = focusInfoAction(action, (file) => drawn.includes(file));
      applyOutcome(app.link, binding.dispatch, hotIntent(app.graph, binding.state, intent));
    },
    onHeader: (action: ViewAction) => {
      const event = hotAction(action, binding.state);
      if (event !== null) {
        binding.dispatch(event);
      }
    },
    onJump: jump === null ? null : () => app.link.onWrite('push', jump),
  };
}
