import type { ReactElement } from 'react';
import type { EntryPoint } from '#src/features/root/RootTypes.ts';

type EntryCardProps = {
  entry: EntryPoint;
  figure: string | undefined;
  onOpen: (entry: EntryPoint) => void;
};

export function EntryCard({ entry, figure, onOpen }: EntryCardProps): ReactElement {
  return (
    <button type="button" className="bg-card" onClick={() => onOpen(entry)}>
      <span className="bg-card-name">{entry.name}</span>
      <span className="bg-card-description">{entry.description}</span>
      {figure !== undefined && <span className="bg-mono bg-card-figure">{figure}</span>}
    </button>
  );
}
