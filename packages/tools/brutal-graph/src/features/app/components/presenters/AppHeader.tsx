import type { ReactElement } from 'react';
import type { HeaderModel } from '#src/features/app/AppTypes.ts';

type AppHeaderProps = { header: HeaderModel };

export function AppHeader({ header }: AppHeaderProps): ReactElement {
  return (
    <header className="bg-header">
      <div className="bg-heading">
        <h1 className="bg-title">{header.title}</h1>
        <span className="bg-mono bg-project">
          {header.project} · {header.stats}
        </span>
      </div>
    </header>
  );
}
