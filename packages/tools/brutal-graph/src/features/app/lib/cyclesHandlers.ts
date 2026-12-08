import type {
  CyclesActions,
  CyclesBinding,
  FocusTarget,
  ViewAction,
} from '#src/features/app/AppTypes.ts';
import { applyOutcome } from '#src/features/app/lib/applyOutcome.ts';
import { cyclesAction } from '#src/features/app/lib/cyclesAction.ts';
import { cyclesJump } from '#src/features/app/lib/cyclesJump.ts';
import { focusInfoAction } from '#src/features/app/lib/focusInfoAction.ts';
import { focusIntent } from '#src/features/app/lib/focusIntent.ts';

export function cyclesHandlers(app: FocusTarget, binding: CyclesBinding): CyclesActions {
  const drawn = binding.model.cycles[binding.model.index] ?? [];
  const jump = cyclesJump(app.graph, binding.state, binding.model);
  return {
    onInfo: (action: ViewAction) => {
      const intent = focusInfoAction(action, (file) => drawn.includes(file));
      applyOutcome(
        app.link,
        binding.dispatch,
        focusIntent(app.graph, binding.state.showTests, 'cycles', intent),
      );
    },
    onHeader: (action: ViewAction) => {
      const event = cyclesAction(action, binding.state);
      if (event !== null) {
        binding.dispatch(event);
      }
    },
    onJump: jump === null ? null : () => app.link.onWrite('push', jump),
  };
}
