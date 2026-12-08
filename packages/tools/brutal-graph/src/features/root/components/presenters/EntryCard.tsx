import type { ReactElement } from 'react';
import type { EntryPoint } from '#src/features/root/RootTypes.ts';

type EntryCardProps = {
  entry: EntryPoint;
  preview: ReactElement | undefined;
  onOpen: (entry: EntryPoint) => void;
};

export function EntryCard({ entry, preview, onOpen }: EntryCardProps): ReactElement {
  return (
    <button type="button" className="bg-card" onClick={() => onOpen(entry)}>
      <span className="bg-card-name">{entry.name}</span>
      <span className="bg-card-description">{entry.description}</span>
      {preview !== undefined && <span className="bg-card-preview">{preview}</span>}
    </button>
  );
}
