import type { ReactElement } from 'react';
import type { EntryPoint } from '#src/features/root/RootTypes.ts';

type EntryCardProps = { entry: EntryPoint; onOpen: (entry: EntryPoint) => void };

export function EntryCard({ entry, onOpen }: EntryCardProps): ReactElement {
  return (
    <button type="button" className="bg-card" onClick={() => onOpen(entry)}>
      <span className="bg-card-name">{entry.name}</span>
      <span className="bg-card-description">{entry.description}</span>
    </button>
  );
}
