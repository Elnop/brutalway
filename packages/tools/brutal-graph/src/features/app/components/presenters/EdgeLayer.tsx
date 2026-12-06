import type { ReactElement } from 'react';
import type { EdgeHead, EdgeLines, EdgeSegment } from '#src/features/app/AppTypes.ts';

type EdgeLayerProps = { lines: EdgeLines };

type EdgeStrokeProps = { segment: EdgeSegment };

type EdgeArrowProps = { head: EdgeHead };

function EdgeStroke({ segment }: EdgeStrokeProps): ReactElement {
  const { x, y, length, width, angle } = segment;
  return (
    <div
      aria-hidden="true"
      className={`bg-edge bg-edge-${segment.tone}`}
      style={{ left: x, top: y, width: length, height: width, transform: `rotate(${angle}deg)` }}
    />
  );
}

function EdgeArrow({ head }: EdgeArrowProps): ReactElement {
  return (
    <div
      aria-hidden="true"
      className={`bg-head bg-head-${head.tone}`}
      style={{ left: head.x, top: head.y, transform: `rotate(${head.angle}deg)` }}
    />
  );
}

export function EdgeLayer({ lines }: EdgeLayerProps): ReactElement {
  return (
    <>
      {lines.segments.map((segment) => (
        <EdgeStroke key={segment.key} segment={segment} />
      ))}
      {lines.heads.map((head) => (
        <EdgeArrow key={head.edge} head={head} />
      ))}
    </>
  );
}
