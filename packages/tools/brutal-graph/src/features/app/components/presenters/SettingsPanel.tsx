import { useId, useRef } from 'react';
import type { ReactElement, RefObject } from 'react';
import type { AppChrome, ViewAction, ZoomState } from '#src/features/app/AppTypes.ts';
import { BudgetBar } from '#src/features/app/components/presenters/BudgetBar.tsx';
import { DepthPicker } from '#src/features/app/components/presenters/DepthPicker.tsx';
import { ExternalsPicker } from '#src/features/app/components/presenters/ExternalsPicker.tsx';
import { LayerPicker } from '#src/features/app/components/presenters/LayerPicker.tsx';
import { FloatRow } from '#src/features/app/components/presenters/FloatRow.tsx';
import { useEscapeKey } from '#src/features/app/hooks/useEscapeKey.ts';
import { useFocusOnOpen } from '#src/features/app/hooks/useFocusOnOpen.ts';
import { ZoomBar } from '#src/features/app/components/presenters/ZoomBar.tsx';

type SettingsPanelProps = {
  treeShown: boolean;
  chrome: Pick<AppChrome, 'settings' | 'budget' | 'depth' | 'layers'>;
  zoom: ZoomState;
  onAction: (action: ViewAction) => void;
  onBudgetChange: (value: number | null) => void;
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

type OptionPickersProps = Pick<SettingsPanelProps, 'chrome' | 'onAction'>;

type SettingsBodyProps = Pick<
  SettingsPanelProps,
  'chrome' | 'zoom' | 'onAction' | 'onBudgetChange'
> & {
  panelRef: RefObject<HTMLDivElement | null>;
  id: string;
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

function OptionPickers({ chrome, onAction }: OptionPickersProps): ReactElement {
  return (
    <>
      <ExternalsPicker control={chrome.settings.externals} onAction={onAction} />
      {chrome.layers !== null && <LayerPicker picker={chrome.layers} onAction={onAction} />}
    </>
  );
}

function SettingsBody({
  panelRef,
  id,
  chrome,
  zoom,
  onAction,
  onBudgetChange,
}: SettingsBodyProps): ReactElement {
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
      <OptionPickers chrome={chrome} onAction={onAction} />
      <BudgetBar budget={chrome.budget} onChange={onBudgetChange} />
      <ZoomBar zoom={zoom} />
      {chrome.depth !== null && <DepthPicker bar={chrome.depth} onAction={onAction} />}
    </div>
  );
}

export function SettingsPanel(props: SettingsPanelProps): ReactElement {
  const { open } = props.chrome.settings;
  const panelId = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEscapeKey({ active: open, anchor: button, onAction: props.onAction });
  useFocusOnOpen(open, panel);
  return (
    <>
      <FloatRow {...props} open={open} panelId={panelId} buttonRef={button} />
      <SettingsBody {...props} panelRef={panel} id={panelId} />
    </>
  );
}
