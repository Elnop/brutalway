import type { ReactElement } from 'react';
import { PREVIEW_TEXTS } from '#src/features/app/configs/AppConfig.ts';
import type { ChangesPreviewState } from '#src/features/app/AppTypes.ts';
import { changeSummaryText } from '#src/features/app/lib/changeSummary.ts';

type ChangesPreviewProps = { state: ChangesPreviewState };

export function ChangesPreview({ state }: ChangesPreviewProps): ReactElement | null {
  if (state.status === 'failed') {
    return null;
  }
  const text =
    state.status === 'loading' ? PREVIEW_TEXTS.loading : changeSummaryText(state.summary);
  return (
    <span className={`bg-mono bg-changes-preview${state.status === 'loading' ? ' bg-quiet' : ''}`}>
      {text}
    </span>
  );
}
