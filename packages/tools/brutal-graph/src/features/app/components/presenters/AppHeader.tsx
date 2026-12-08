import type { ReactElement, ReactNode } from 'react';
import type { ExportBinding, HeaderSlots } from '#src/features/app/components/ComponentTypes.ts';
import { TrailNav } from '#src/features/app/components/presenters/TrailNav.tsx';
import { FigureView } from '#src/features/app/components/presenters/FigureView.tsx';
import { ExportMenu } from '#src/features/app/components/presenters/ExportMenu.tsx';
import type { HeaderModel, TrailModel, ViewAction } from '#src/features/app/AppTypes.ts';

type AppHeaderProps = {
  header: HeaderModel;
  trail: TrailModel;
  slots: HeaderSlots;
  exporter?: ExportBinding | undefined;
  onAction: (action: ViewAction) => void;
};

function hasContent(slot: ReactNode): boolean {
  return slot !== undefined && slot !== null && slot !== false;
}

type HomeButtonProps = { onHome: () => void };

function HomeButton({ onHome }: HomeButtonProps): ReactElement {
  return (
    <button type="button" className="bg-home" title="Retour à l’accueil" onClick={onHome}>
      Accueil
    </button>
  );
}

export function AppHeader({
  header,
  trail,
  slots,
  exporter,
  onAction,
}: AppHeaderProps): ReactElement {
  return (
    <header className="bg-header">
      {slots.onHome !== undefined && <HomeButton onHome={slots.onHome} />}
      {hasContent(slots.leading) && <div className="bg-header-slot">{slots.leading}</div>}
      <TrailNav trail={trail} onAction={onAction} />
      <span className="bg-mono bg-project">{header.stats}</span>
      {header.figures.map((figure) => (
        <FigureView key={figure.label} figure={figure} onAction={onAction} />
      ))}
      <div className="bg-header-spacer" />
      {exporter !== undefined && <ExportMenu rootRef={exporter.root} menu={exporter.menu} />}
      {hasContent(slots.trailing) && <div className="bg-header-slot">{slots.trailing}</div>}
    </header>
  );
}
