import type { ReactElement } from 'react';
import type { RingDrawing, RingLine } from '#src/features/app/AppTypes.ts';
import { ringPoints } from '#src/features/app/lib/ringPoints.ts';
import { thumbnailFrame } from '#src/features/app/lib/thumbnailFrame.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type RingThumbnailProps = { graph: Graph; drawing: RingDrawing };

type ThumbnailLineProps = { line: RingLine };

function ThumbnailLine({ line }: ThumbnailLineProps): ReactElement {
  return (
    <g>
      <polyline
        className={`bg-ring-line bg-ring-${line.style}`}
        vectorEffect="non-scaling-stroke"
        points={ringPoints(line.points)}
      />
      <polygon className="bg-ring-arrow" points={ringPoints(line.arrow)} />
    </g>
  );
}

export function RingThumbnail({ graph, drawing }: RingThumbnailProps): ReactElement {
  const frame = thumbnailFrame(drawing);
  return (
    <svg className="bg-thumbnail" viewBox={frame.viewBox} aria-hidden="true">
      {drawing.lines.map((line) => (
        <ThumbnailLine key={`${line.from}>${line.to}`} line={line} />
      ))}
      {drawing.nodes.map((node) => (
        <circle
          key={node.file}
          className={`bg-ring-node bg-role-${graph.files[node.file]?.role ?? 'module'}`}
          cx={node.x}
          cy={node.y}
          r={frame.radius}
        />
      ))}
    </svg>
  );
}
