import type { ReactElement } from 'react';
import { decorationClass, decorationStyle } from '#src/features/app/lib/decorationView.ts';
import type { EdgeLines, EdgeStroke, EdgeTone } from '#src/features/app/AppTypes.ts';

type EdgeLayerProps = { lines: EdgeLines; width: number; height: number };

type EdgeLineProps = { stroke: EdgeStroke };

const TONES: EdgeTone[] = ['plain', 'direct', 'chain', 'dim', 'path'];

type ArrowMarkerProps = { tone: EdgeTone };

function ArrowMarker({ tone }: ArrowMarkerProps): ReactElement {
  return (
    <marker
      id={`bg-arrow-${tone}`}
      viewBox="0 0 12 9"
      refX="12"
      refY="4.5"
      markerWidth="12"
      markerHeight="9"
      markerUnits="userSpaceOnUse"
      orient="auto"
    >
      <path className={`bg-arrow bg-arrow-${tone}`} d="M0,0 L12,4.5 L0,9 Z" />
    </marker>
  );
}

function EdgeCount({ stroke }: EdgeLineProps): ReactElement | null {
  const text = stroke.decoration?.text;
  if (text === undefined) {
    return null;
  }
  return (
    <text
      className={`bg-edge-count bg-edge-count-${stroke.tone}`}
      x={(stroke.from.x + stroke.to.x) / 2}
      y={(stroke.from.y + stroke.to.y) / 2}
      textAnchor="middle"
      dominantBaseline="central"
    >
      {text}
    </text>
  );
}

function EdgeLine({ stroke }: EdgeLineProps): ReactElement {
  return (
    <line
      className={`bg-edge bg-edge-${stroke.tone}${decorationClass(stroke.decoration)}`}
      style={decorationStyle(stroke.decoration)}
      x1={stroke.from.x}
      y1={stroke.from.y}
      x2={stroke.to.x}
      y2={stroke.to.y}
      markerEnd={`url(#bg-arrow-${stroke.tone})`}
    />
  );
}

export function EdgeLayer({ lines, width, height }: EdgeLayerProps): ReactElement {
  return (
    <svg aria-hidden="true" className="bg-edges" width={width} height={height}>
      <defs>
        {TONES.map((tone) => (
          <ArrowMarker key={tone} tone={tone} />
        ))}
      </defs>
      {lines.edges.map((stroke) => (
        <EdgeLine key={stroke.edge} stroke={stroke} />
      ))}
      {lines.edges.map((stroke) => (
        <EdgeCount key={stroke.edge} stroke={stroke} />
      ))}
    </svg>
  );
}
