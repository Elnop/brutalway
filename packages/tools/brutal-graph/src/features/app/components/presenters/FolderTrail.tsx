import type { ReactElement } from 'react';
import type { Crumb, TrailModel, ViewAction } from '#src/features/app/AppTypes.ts';

type FolderTrailProps = { trail: TrailModel; onAction: (action: ViewAction) => void };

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

export function FolderTrail({ trail, onAction }: FolderTrailProps): ReactElement {
  return (
    <nav aria-label="Dossier courant" className="bg-trail">
      {trail.crumbs.map((crumb) => (
        <CrumbLink key={crumb.path} crumb={crumb} first={crumb.path === ''} onAction={onAction} />
      ))}
    </nav>
  );
}
