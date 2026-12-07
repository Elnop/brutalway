import type { ReactElement } from 'react';
import type { AppChrome, ViewAction, ZoomState } from '#src/features/app/AppTypes.ts';
import { BudgetBar } from '#src/features/app/components/presenters/BudgetBar.tsx';
import { DepthPicker } from '#src/features/app/components/presenters/DepthPicker.tsx';
import { FloatingToggle } from '#src/features/app/components/presenters/FloatingToggles.tsx';
import { useEscapeKey } from '#src/features/app/hooks/useEscapeKey.ts';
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

type SettingsButtonProps = Pick<SettingsPanelProps, 'onAction'> & { open: boolean };

const PANEL_ID = 'bg-settings-panel';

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

function SettingsButton({ open, onAction }: SettingsButtonProps): ReactElement {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={PANEL_ID}
      className="bg-float"
      onClick={() => onAction({ type: 'settings', open: !open })}
    >
      Réglages
    </button>
  );
}

export function SettingsPanel({
  treeShown,
  chrome,
  zoom,
  onAction,
}: SettingsPanelProps): ReactElement {
  const { open } = chrome.settings;
  useEscapeKey(open, onAction);
  return (
    <>
      <div className="bg-float-row">
        {!treeShown && <FloatingToggle side="tree" onAction={onAction} />}
        <SettingsButton open={open} onAction={onAction} />
      </div>
      {open && (
        <div id={PANEL_ID} role="group" aria-label="Réglages" className="bg-settings">
          <DisplaySection settings={chrome.settings} onAction={onAction} />
          <BudgetBar budget={chrome.budget} onAction={onAction} />
          <ZoomBar zoom={zoom} />
          {chrome.depth !== null && <DepthPicker bar={chrome.depth} onAction={onAction} />}
        </div>
      )}
    </>
  );
}
