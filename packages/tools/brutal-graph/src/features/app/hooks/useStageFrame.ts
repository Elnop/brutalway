import { useLayoutEffect } from 'react';
import type { RefObject } from 'react';
import type { ViewAction, ViewState } from '#src/features/app/AppTypes.ts';
import { isFloating } from '#src/features/app/lib/isFloating.ts';
import { fitSnapshot } from '#src/features/app/lib/fitSnapshot.ts';

type StageElements = {
  stage: RefObject<HTMLElement | null>;
  overlay: RefObject<HTMLElement | null>;
};

export function useStageFrame(
  elements: StageElements,
  state: ViewState,
  onAction: (action: ViewAction) => void,
): void {
  useLayoutEffect(() => {
    if (state.frame !== null) {
      return;
    }
    const measured = { viewport: elements.stage.current, overlay: elements.overlay.current };
    const { size, insets } = fitSnapshot('', measured, isFloating(state));
    if (size.w > 0 && size.h > 0) {
      onAction({ type: 'stage', frame: { size, insets } });
    }
  });
}
