import type { ReactElement, ReactNode } from 'react';
import { RING_NODE_RADIUS, RING_TYPE_LABEL } from '#src/features/app/AppConfig.ts';
import type { RingDrawing, RingLine, RingNode, RingText } from '#src/features/app/AppTypes.ts';
import { isActivationKey } from '#src/features/app/lib/isActivationKey.ts';
import { ringLabel } from '#src/features/app/lib/ringLabel.ts';
import { ringPoints } from '#src/features/app/lib/ringPoints.ts';
import { ringText } from '#src/features/app/lib/ringText.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type CycleRingProps = {
  graph: Graph;
  drawing: RingDrawing;
  selected: number | null;
  onSelect: (file: number) => void;
};

type RingCaptionProps = {
  className: string;
  x: number;
  y: number;
  anchor: RingText['anchor'];
  children: ReactNode;
};

type RingLineViewProps = { line: RingLine };

type RingNodeTextProps = { path: string; node: RingNode; size: number };

type RingNodeViewProps = {
  graph: Graph;
  node: RingNode;
  size: number;
  selected: boolean;
  onSelect: (file: number) => void;
};

function RingCaption({ className, x, y, anchor, children }: RingCaptionProps): ReactElement {
  return (
    <text className={className} x={x} y={y} textAnchor={anchor} dominantBaseline="middle">
      {children}
    </text>
  );
}

function RingLineView({ line }: RingLineViewProps): ReactElement {
  const chord = line.chord ? ' bg-ring-chord' : '';
  return (
    <>
      <polyline
        className={`bg-ring-line bg-ring-${line.style}${chord}`}
        points={ringPoints(line.points)}
      />
      <polygon className="bg-ring-arrow" points={ringPoints(line.arrow)} />
      {line.label !== null && (
        <RingCaption className="bg-ring-label" x={line.label.x} y={line.label.y} anchor="middle">
          {RING_TYPE_LABEL}
        </RingCaption>
      )}
    </>
  );
}

function RingNodeText({ path, node, size }: RingNodeTextProps): ReactElement {
  const label = ringLabel(path);
  const text = ringText(node, size);
  return (
    <>
      <RingCaption className="bg-ring-name" x={text.x} y={text.nameY} anchor={text.anchor}>
        {label.name}
      </RingCaption>
      {node.named && label.folder !== null && (
        <RingCaption className="bg-ring-folder" x={text.x} y={text.folderY} anchor={text.anchor}>
          {label.folder}
        </RingCaption>
      )}
    </>
  );
}

function RingNodeView({ graph, node, size, selected, onSelect }: RingNodeViewProps): ReactElement {
  const file = graph.files[node.file];
  const tone = `bg-role-${file?.role ?? 'module'}${selected ? ' bg-ring-selected' : ''}`;
  return (
    <g
      data-file={node.file}
      role="button"
      tabIndex={0}
      aria-label={file?.path}
      className="bg-ring-file"
      onClick={() => onSelect(node.file)}
      onKeyDown={(event) => isActivationKey(event.key) && onSelect(node.file)}
    >
      <circle className={`bg-ring-node ${tone}`} cx={node.x} cy={node.y} r={RING_NODE_RADIUS} />
      <RingNodeText path={file?.path ?? ''} node={node} size={size} />
    </g>
  );
}

export function CycleRing({ graph, drawing, selected, onSelect }: CycleRingProps): ReactElement {
  return (
    <div className="bg-drawing">
      <svg
        viewBox={`0 0 ${drawing.width} ${drawing.height}`}
        style={{ minWidth: drawing.width, minHeight: drawing.height }}
      >
        {drawing.lines.map((line) => (
          <RingLineView key={`${line.from}>${line.to}`} line={line} />
        ))}
        {drawing.nodes.map((node) => (
          <RingNodeView
            key={node.file}
            graph={graph}
            node={node}
            size={drawing.width}
            selected={node.file === selected}
            onSelect={onSelect}
          />
        ))}
      </svg>
    </div>
  );
}
