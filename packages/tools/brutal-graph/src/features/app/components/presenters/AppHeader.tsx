import type { ReactElement } from 'react';
import type { HeaderModel, ViewAction } from '#src/features/app/AppTypes.ts';

type AppHeaderProps = { header: HeaderModel; onAction: (action: ViewAction) => void };

type HeaderOptionProps = {
  label: string;
  hint: string | undefined;
  checked: boolean;
  onToggle: () => void;
};

function HeaderOption({ label, hint, checked, onToggle }: HeaderOptionProps): ReactElement {
  return (
    <label title={hint} className="bg-check">
      <input type="checkbox" checked={checked} onChange={onToggle} />
      {label}
    </label>
  );
}

export function AppHeader({ header, onAction }: AppHeaderProps): ReactElement {
  return (
    <header className="bg-header">
      <div className="bg-heading">
        <h1 className="bg-title">{header.title}</h1>
        <span className="bg-mono bg-project">
          {header.project} · {header.stats}
        </span>
      </div>
      <div className="bg-spacer" />
      <HeaderOption
        label="Masquer les dossiers inactifs"
        hint="Pendant un focus, n’affiche que les éléments reliés à la sélection"
        checked={header.hideInactive}
        onToggle={() => onAction({ type: 'toggleInactive' })}
      />
      <HeaderOption
        label="Masquer les tests"
        hint={undefined}
        checked={header.hideTests}
        onToggle={() => onAction({ type: 'toggleTests' })}
      />
    </header>
  );
}
