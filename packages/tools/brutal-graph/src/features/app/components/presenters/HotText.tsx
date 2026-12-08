import type { ReactElement } from 'react';

type HotTextProps = { className: string; x: number; y: number; children: string };

export function HotText({ className, x, y, children }: HotTextProps): ReactElement {
  return (
    <text className={className} x={x} y={y} textAnchor="start" dominantBaseline="middle">
      {children}
    </text>
  );
}
