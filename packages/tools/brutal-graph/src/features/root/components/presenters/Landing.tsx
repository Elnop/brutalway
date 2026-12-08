import type { ReactElement, ReactNode } from 'react';
import { EntryCard } from '#src/features/root/components/presenters/EntryCard.tsx';
import type { EntryPoint, Figure } from '#src/features/root/RootTypes.ts';

type LandingProps = {
  name: string;
  figures: Figure[];
  entries: EntryPoint[];
  cardFigures: Record<string, string>;
  actions: ReactNode;
  onOpen: (entry: EntryPoint) => void;
};

type LandingFiguresProps = { figures: Figure[] };

function LandingFigures({ figures }: LandingFiguresProps): ReactElement {
  return (
    <dl className="bg-figures">
      {figures.map((figure) => (
        <div key={figure.label} className="bg-figure">
          <dt>{figure.label}</dt>
          <dd className="bg-mono">{figure.value}</dd>
          {figure.note !== undefined && <dd className="bg-figure-note">{figure.note}</dd>}
        </div>
      ))}
    </dl>
  );
}

export function Landing({
  name,
  figures,
  entries,
  cardFigures,
  actions,
  onOpen,
}: LandingProps): ReactElement {
  return (
    <main className="bg-app bg-landing">
      <header className="bg-landing-head">
        <h1 className="bg-landing-name">{name}</h1>
        <div className="bg-landing-actions">{actions}</div>
      </header>
      <LandingFigures figures={figures} />
      <ul className="bg-cards">
        {entries.map((entry) => (
          <li key={entry.id}>
            <EntryCard entry={entry} figure={cardFigures[entry.id]} onOpen={onOpen} />
          </li>
        ))}
      </ul>
    </main>
  );
}
