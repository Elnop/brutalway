import type { ReactElement, ReactNode } from 'react';
import type { HeaderSlots } from '#src/features/app/components/ComponentTypes.ts';
import type { Crumb, HeaderModel, TrailModel, ViewAction } from '#src/features/app/AppTypes.ts';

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
      <div className="bg-header-spacer" />
      {hasContent(slots.trailing) && <div className="bg-header-slot">{slots.trailing}</div>}
    </header>
  );
}
