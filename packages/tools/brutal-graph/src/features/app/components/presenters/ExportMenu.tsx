import { useId } from 'react';
import type { ReactElement, RefObject } from 'react';
import { EXPORT_LABELS } from '#src/features/app/configs/AppConfig.ts';
import type { ExportMenuModel } from '#src/features/app/components/ComponentTypes.ts';

type ExportMenuProps = { rootRef: RefObject<HTMLDivElement | null>; menu: ExportMenuModel };

type PanelProps = { menu: ExportMenuModel };

type ChoiceGroupProps<T extends string> = {
  label: string;
  choices: ReadonlyArray<{ id: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
};

function ChoiceGroup<T extends string>({
  label,
  choices,
  value,
  onChange,
}: ChoiceGroupProps<T>): ReactElement {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className="bg-bar">
      <span className="bg-bar-title">{label}</span>
      {choices.map((choice) => (
        <label key={choice.id} className="bg-check">
          <input
            type="radio"
            name={name}
            checked={choice.id === value}
            onChange={() => onChange(choice.id)}
          />
          {choice.label}
        </label>
      ))}
    </div>
  );
}

function ExportActions({ menu }: PanelProps): ReactElement {
  const busy = menu.status.kind === 'busy';
  return (
    <div className="bg-export-actions">
      <button type="button" disabled={busy} onClick={() => menu.onRun('download')}>
        {EXPORT_LABELS.download}
      </button>
      {menu.format === 'png' && menu.canCopy && (
        <button type="button" disabled={busy} onClick={() => menu.onRun('copy')}>
          {EXPORT_LABELS.copy}
        </button>
      )}
    </div>
  );
}

function ExportPanel({ menu }: PanelProps): ReactElement {
  return (
    <div role="group" aria-label={EXPORT_LABELS.button} className="bg-export-panel">
      <ChoiceGroup
        label={EXPORT_LABELS.format}
        choices={EXPORT_LABELS.formats}
        value={menu.format}
        onChange={(format) => menu.dispatch({ type: 'format', format })}
      />
      {menu.framingChoice && (
        <ChoiceGroup
          label={EXPORT_LABELS.framing}
          choices={EXPORT_LABELS.framings}
          value={menu.framing}
          onChange={(framing) => menu.dispatch({ type: 'framing', framing })}
        />
      )}
      <ExportActions menu={menu} />
      <p role="status" className={`bg-export-status bg-export-${menu.status.kind}`}>
        {menu.status.message}
      </p>
    </div>
  );
}

export function ExportMenu({ rootRef, menu }: ExportMenuProps): ReactElement {
  return (
    <div ref={rootRef} className="bg-export">
      <button
        type="button"
        className="bg-export-toggle"
        aria-haspopup="true"
        aria-expanded={menu.open}
        onClick={() => menu.dispatch({ type: 'toggle' })}
      >
        {EXPORT_LABELS.button}
      </button>
      {menu.open && <ExportPanel menu={menu} />}
    </div>
  );
}
