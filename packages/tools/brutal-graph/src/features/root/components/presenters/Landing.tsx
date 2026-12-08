import type { ReactElement, ReactNode } from 'react';
import { EntryCard } from '#src/features/root/components/presenters/EntryCard.tsx';
import { LandingFigures } from '#src/features/root/components/presenters/LandingFigures.tsx';
import type { EntryPoint, Figure } from '#src/features/root/RootTypes.ts';

type LandingProps = {
  name: string;
  figures: Figure[];
  entries: EntryPoint[];
  previews: Record<string, ReactElement>;
  backdrop: ReactNode;
  actions: ReactNode;
  onOpen: (entry: EntryPoint) => void;
};

type LandingHeadProps = Pick<LandingProps, 'name' | 'figures' | 'actions'>;

function LandingHead({ name, figures, actions }: LandingHeadProps): ReactElement {
  return (
    <header className="bg-landing-head">
      <div className="bg-landing-title">
        <h1 className="bg-landing-name">{name}</h1>
        <LandingFigures figures={figures} />
      </div>
      <div className="bg-landing-actions">{actions}</div>
    </header>
  );
}

export function Landing({
  entries,
  previews,
  backdrop,
  onOpen,
  ...head
}: LandingProps): ReactElement {
  return (
    <div className="bg-app bg-landing">
      {backdrop}
      <main className="bg-landing-body">
        <LandingHead {...head} />
        <ul className="bg-cards">
          {entries.map((entry) => (
            <li key={entry.id}>
              <EntryCard entry={entry} preview={previews[entry.id]} onOpen={onOpen} />
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
