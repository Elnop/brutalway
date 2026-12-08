import type { ReactElement } from 'react';
import type { Figure } from '#src/features/root/RootTypes.ts';

type LandingFiguresProps = { figures: Figure[] };

function textOf(figure: Figure): string {
  const note = figure.note === undefined ? '' : ` (${figure.note})`;
  return `${figure.value} ${figure.label}${note}`;
}

export function LandingFigures({ figures }: LandingFiguresProps): ReactElement {
  return <p className="bg-landing-totals bg-mono">{figures.map(textOf).join(' · ')}</p>;
}
