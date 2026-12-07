import type { ReactElement, ReactNode } from 'react';
import type { HeaderSlots } from '#src/features/app/components/ComponentTypes.ts';
import type {
  Crumb,
  HeaderFigure,
  HeaderModel,
  TrailModel,
  ViewAction,
} from '#src/features/app/AppTypes.ts';

type AppHeaderProps = {
  header: HeaderModel;
  trail: TrailModel;
  slots: HeaderSlots;
  onAction: (action: ViewAction) => void;
};

type CrumbLinkProps = { crumb: Crumb; first: boolean; onAction: (action: ViewAction) => void };

function CrumbLink({ crumb, first, onAction }: CrumbLinkProps): ReactElement {
  return (
    <>
      {!first && (
        <span aria-hidden="true" className="bg-trail-separator">
          /
        </span>
      )}
      <button
        type="button"
        aria-current={crumb.current ? 'location' : undefined}
        className={`bg-crumb bg-mono${crumb.current ? ' bg-crumb-current' : ''}`}
        onClick={() => onAction({ type: 'go', cwd: crumb.path })}
      >
        {crumb.label}
      </button>
    </>
  );
}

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

type FigureViewProps = { figure: HeaderFigure; onAction: (action: ViewAction) => void };

function FigureView({ figure, onAction }: FigureViewProps): ReactElement {
  const { action } = figure;
  const text = `${figure.label} ${figure.value}`;
  if (action === undefined) {
    return (
      <span className="bg-mono bg-figure" title={figure.hint}>
        {text}
      </span>
    );
  }
  return (
    <button
      type="button"
      className="bg-mono bg-figure bg-figure-action"
      title={figure.hint}
      onClick={() => onAction(action)}
    >
      {text}
    </button>
  );
}

export function AppHeader({ header, trail, slots, onAction }: AppHeaderProps): ReactElement {
  return (
    <header className="bg-header">
      {slots.onHome !== undefined && <HomeButton onHome={slots.onHome} />}
      {hasContent(slots.leading) && <div className="bg-header-slot">{slots.leading}</div>}
      <nav aria-label="Dossier courant" className="bg-trail">
        {trail.crumbs.map((crumb) => (
          <CrumbLink key={crumb.path} crumb={crumb} first={crumb.path === ''} onAction={onAction} />
        ))}
      </nav>
      <span className="bg-mono bg-project">{header.stats}</span>
      {header.figures.map((figure) => (
        <FigureView key={figure.label} figure={figure} onAction={onAction} />
      ))}
      <div className="bg-header-spacer" />
      {hasContent(slots.trailing) && <div className="bg-header-slot">{slots.trailing}</div>}
    </header>
  );
}
