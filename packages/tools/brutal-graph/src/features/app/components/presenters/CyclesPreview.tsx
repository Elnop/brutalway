import type { ReactElement } from 'react';
import type { CyclesPreviewModel } from '#src/features/app/AppTypes.ts';
import { RingThumbnail } from '#src/features/app/components/presenters/RingThumbnail.tsx';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type CyclesPreviewProps = { graph: Graph; model: CyclesPreviewModel };

export function CyclesPreview({ graph, model }: CyclesPreviewProps): ReactElement {
  const { drawing, headline, more } = model;
  return (
    <span className="bg-cycles-preview">
      {drawing !== null && <RingThumbnail graph={graph} drawing={drawing} />}
      <span className="bg-cycles-text">
        <span className={`bg-mono bg-cycles-headline${drawing === null ? '' : ' bg-alert'}`}>
          {headline}
        </span>
        {more !== null && <span className="bg-mono bg-cycles-more">{more}</span>}
      </span>
    </span>
  );
}
