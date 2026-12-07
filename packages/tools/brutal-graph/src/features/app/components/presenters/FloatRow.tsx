import type { ReactElement, RefObject } from 'react';
import type { ViewAction } from '#src/features/app/AppTypes.ts';
import { FloatingToggle } from '#src/features/app/components/presenters/FloatingToggles.tsx';

type SettingsButtonProps = {
  open: boolean;
  panelId: string;
  buttonRef: RefObject<HTMLButtonElement | null>;
  onAction: (action: ViewAction) => void;
};

type FloatRowProps = SettingsButtonProps & { treeShown: boolean };

function SettingsButton({ open, panelId, buttonRef, onAction }: SettingsButtonProps): ReactElement {
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-expanded={open}
      aria-controls={panelId}
      className="bg-float bg-float-inline"
      onClick={() => onAction({ type: 'settings', open: !open })}
    >
      Réglages
    </button>
  );
}

export function FloatRow({
  treeShown,
  open,
  panelId,
  buttonRef,
  onAction,
}: FloatRowProps): ReactElement {
  return (
    <div className="bg-float-row">
      {!treeShown && <FloatingToggle side="tree" onAction={onAction} />}
      <SettingsButton open={open} panelId={panelId} buttonRef={buttonRef} onAction={onAction} />
    </div>
  );
}
