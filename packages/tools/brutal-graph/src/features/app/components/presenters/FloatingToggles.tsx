import type { ReactElement } from 'react';
import type { ViewAction } from '#src/features/app/AppTypes.ts';

type FloatingTogglesProps = {
  showInfo: boolean;
  onAction: (action: ViewAction) => void;
};

type FloatingToggleProps = { side: 'tree' | 'info'; onAction: (action: ViewAction) => void };

const TOGGLES = {
  tree: { label: 'Afficher l’arborescence', text: '» Arborescence', place: 'bg-float-inline' },
  info: { label: 'Afficher les détails', text: 'Détails «', place: 'bg-float-right' },
};

export function FloatingToggle({ side, onAction }: FloatingToggleProps): ReactElement {
  const toggle = TOGGLES[side];
  return (
    <button
      type="button"
      aria-label={toggle.label}
      className={`bg-float ${toggle.place}`}
      onClick={() => onAction({ type: 'panel', side, open: true })}
    >
      {toggle.text}
    </button>
  );
}

export function FloatingToggles({ showInfo, onAction }: FloatingTogglesProps): ReactElement | null {
  return showInfo ? null : <FloatingToggle side="info" onAction={onAction} />;
}
