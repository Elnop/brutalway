import { useId, useRef } from 'react';
import type { ReactElement, RefObject } from 'react';
import type { AppChrome, ViewAction, ZoomState } from '#src/features/app/AppTypes.ts';
import { BudgetBar } from '#src/features/app/components/presenters/BudgetBar.tsx';
import { DepthPicker } from '#src/features/app/components/presenters/DepthPicker.tsx';
import { FloatingToggle } from '#src/features/app/components/presenters/FloatingToggles.tsx';
import { useEscapeKey } from '#src/features/app/hooks/useEscapeKey.ts';
import { useFocusOnOpen } from '#src/features/app/hooks/useFocusOnOpen.ts';
import { ZoomBar } from '#src/features/app/components/presenters/ZoomBar.tsx';

type SettingsPanelProps = {
  treeShown: boolean;
  chrome: Pick<AppChrome, 'settings' | 'budget' | 'depth'>;
  zoom: ZoomState;
  onAction: (action: ViewAction) => void;
};

type SettingsOptionProps = {
  label: string;
  hint: string | undefined;
  checked: boolean;
  onToggle: () => void;
};

type DisplaySectionProps = Pick<SettingsPanelProps, 'onAction'> & {
  settings: AppChrome['settings'];
};

type SettingsBodyProps = Pick<SettingsPanelProps, 'chrome' | 'zoom' | 'onAction'> & {
  panelRef: RefObject<HTMLDivElement | null>;
  id: string;
};

type SettingsButtonProps = Pick<SettingsPanelProps, 'onAction'> & {
  open: boolean;
  panelId: string;
  buttonRef: RefObject<HTMLButtonElement | null>;
};

function SettingsOption({ label, hint, checked, onToggle }: SettingsOptionProps): ReactElement {
  return (
    <label title={hint} className="bg-check">
      <input type="checkbox" checked={checked} onChange={onToggle} />
      {label}
    </label>
  );
}

function DisplaySection({ settings, onAction }: DisplaySectionProps): ReactElement {
  return (
    <div role="group" aria-label="Affichage" className="bg-bar">
      <span className="bg-bar-title">Affichage</span>
      <SettingsOption
        label="Masquer les dossiers inactifs"
        hint="Pendant un focus, n’affiche que les éléments reliés à la sélection"
        checked={settings.hideInactive}
        onToggle={() => onAction({ type: 'toggleInactive' })}
      />
      <SettingsOption
        label="Masquer les tests"
        hint={undefined}
        checked={settings.hideTests}
        onToggle={() => onAction({ type: 'toggleTests' })}
      />
    </div>
  );
}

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

function SettingsBody({ panelRef, id, chrome, zoom, onAction }: SettingsBodyProps): ReactElement {
  return (
    <div
      ref={panelRef}
      id={id}
      hidden={!chrome.settings.open}
      role="group"
      aria-label="Réglages"
      className="bg-settings"
    >
      <DisplaySection settings={chrome.settings} onAction={onAction} />
      <BudgetBar budget={chrome.budget} onAction={onAction} />
      <ZoomBar zoom={zoom} />
      {chrome.depth !== null && <DepthPicker bar={chrome.depth} onAction={onAction} />}
    </div>
  );
}

export function SettingsPanel({
  treeShown,
  chrome,
  zoom,
  onAction,
}: SettingsPanelProps): ReactElement {
  const { open } = chrome.settings;
  const panelId = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEscapeKey({ active: open, anchor: button, onAction });
  useFocusOnOpen(open, panel);
  return (
    <>
      <div className="bg-float-row">
        {!treeShown && <FloatingToggle side="tree" onAction={onAction} />}
        <SettingsButton open={open} panelId={panelId} buttonRef={button} onAction={onAction} />
      </div>
      <SettingsBody panelRef={panel} id={panelId} chrome={chrome} zoom={zoom} onAction={onAction} />
    </>
  );
}
