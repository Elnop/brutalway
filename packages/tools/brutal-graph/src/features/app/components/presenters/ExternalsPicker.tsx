import type { ReactElement } from 'react';
import type { ExternalsControl, ViewAction } from '#src/features/app/AppTypes.ts';

type ExternalsPickerProps = {
  control: ExternalsControl;
  onAction: (action: ViewAction) => void;
};

export function ExternalsPicker({ control, onAction }: ExternalsPickerProps): ReactElement {
  return (
    <div role="group" aria-label={control.label} className="bg-bar">
      <label title={control.hint} className="bg-check bg-bar-title">
        <input
          type="checkbox"
          checked={control.checked}
          onChange={() => onAction(control.action)}
        />
        {control.label}
      </label>
      {control.filters.map((filter) => (
        <label key={filter.kind} title={filter.hint} className="bg-check">
          <input
            type="checkbox"
            checked={filter.checked}
            onChange={() => onAction(filter.action)}
          />
          {filter.label}
        </label>
      ))}
    </div>
  );
}
