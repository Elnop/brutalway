import type { ReactElement } from 'react';
import type { HeaderFigure, ViewAction } from '#src/features/app/AppTypes.ts';

type FigureViewProps = { figure: HeaderFigure; onAction: (action: ViewAction) => void };

function FigureControl({ figure, onAction }: FigureViewProps): ReactElement {
  const { action, href } = figure;
  const text = `${figure.label} ${figure.value}`;
  const className = `bg-mono bg-figure bg-figure-action${toneOf(figure)}`;
  if (href !== undefined) {
    return (
      <a className={className} title={figure.hint} href={href}>
        {text}
      </a>
    );
  }
  return (
    <button
      type="button"
      className={className}
      title={figure.hint}
      onClick={() => action !== undefined && onAction(action)}
    >
      {text}
    </button>
  );
}

function toneOf(figure: HeaderFigure): string {
  return figure.neutral === true ? ' bg-figure-neutral' : '';
}

export function FigureView({ figure, onAction }: FigureViewProps): ReactElement {
  if (figure.action !== undefined || figure.href !== undefined) {
    return <FigureControl figure={figure} onAction={onAction} />;
  }
  return (
    <span className={`bg-mono bg-figure${toneOf(figure)}`} title={figure.hint}>
      {`${figure.label} ${figure.value}`}
    </span>
  );
}
