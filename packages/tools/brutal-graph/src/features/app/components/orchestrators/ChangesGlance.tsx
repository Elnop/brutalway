import type { ReactElement } from 'react';
import type { ComparisonCapabilities } from '#src/features/app/AppTypes.ts';
import { ChangesPreview } from '#src/features/app/components/presenters/ChangesPreview.tsx';
import { useChangesPreview } from '#src/features/app/hooks/useChangesPreview.ts';

type ChangesGlanceProps = { load: ComparisonCapabilities['loadComparison'] };

export function ChangesGlance({ load }: ChangesGlanceProps): ReactElement | null {
  return <ChangesPreview state={useChangesPreview(load)} />;
}
