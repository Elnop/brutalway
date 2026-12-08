import type {
  CyclesActions,
  CyclesBinding,
  CyclesOutcome,
  CyclesTarget,
  ViewAction,
} from '#src/features/app/AppTypes.ts';
import { cyclesAction } from '#src/features/app/lib/cyclesAction.ts';
import { cyclesIntent } from '#src/features/app/lib/cyclesIntent.ts';
import { cyclesJump } from '#src/features/app/lib/cyclesJump.ts';
import { focusInfoAction } from '#src/features/app/lib/focusInfoAction.ts';

function applyOutcome(app: CyclesTarget, binding: CyclesBinding, outcome: CyclesOutcome): void {
  if (outcome === null) {
    return;
  }
  if ('jump' in outcome) {
    app.link.onWrite('push', outcome.jump);
    return;
  }
  binding.dispatch(outcome.event);
}

export function cyclesHandlers(app: CyclesTarget, binding: CyclesBinding): CyclesActions {
  const drawn = binding.model.cycles[binding.model.index] ?? [];
  const jump = cyclesJump(app.graph, binding.state, binding.model);
  return {
    onInfo: (action: ViewAction) => {
      const intent = focusInfoAction(action, (file) => drawn.includes(file));
      applyOutcome(app, binding, cyclesIntent(app.graph, binding.state, intent));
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
