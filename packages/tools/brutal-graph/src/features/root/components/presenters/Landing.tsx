import type { ReactElement, ReactNode } from 'react';
import { EntryCard } from '#src/features/root/components/presenters/EntryCard.tsx';
import type { EntryPoint, Figure } from '#src/features/root/RootTypes.ts';

type LandingProps = {
  name: string;
  figures: Figure[];
  entries: EntryPoint[];
  actions: ReactNode;
  onOpen: (entry: EntryPoint) => void;
};

export function Landing({ name, figures, entries, actions, onOpen }: LandingProps): ReactElement {
  return (
    <main className="bg-app bg-landing">
      <header className="bg-landing-head">
        <h1 className="bg-landing-name">{name}</h1>
        <div className="bg-landing-actions">{actions}</div>
      </header>
      <dl className="bg-figures">
        {figures.map((figure) => (
          <div key={figure.label} className="bg-figure">
            <dt>{figure.label}</dt>
            <dd className="bg-mono">{figure.value}</dd>
          </div>
        ))}
      </dl>
      <ul className="bg-cards">
        {entries.map((entry) => (
          <li key={entry.id}>
            <EntryCard entry={entry} onOpen={onOpen} />
          </li>
        ))}
      </ul>
    </main>
  );
}
