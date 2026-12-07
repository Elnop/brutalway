import { useId } from 'react';
import type { ReactElement } from 'react';
import type { LayerControl, LayerPickerModel, ViewAction } from '#src/features/app/AppTypes.ts';

type LayerPickerProps = { picker: LayerPickerModel; onAction: (action: ViewAction) => void };

type LayerControlsProps = {
  controls: LayerControl[];
  onAction: (action: ViewAction) => void;
};

function LayerControls({ controls, onAction }: LayerControlsProps): ReactElement[] {
  return controls.map((control) => (
    <label key={control.id} title={control.hint} className="bg-check">
      <input type="checkbox" checked={control.checked} onChange={() => onAction(control.action)} />
      {control.label}
    </label>
  ));
}

export function LayerPicker({ picker, onAction }: LayerPickerProps): ReactElement {
  const group = useId();
  return (
    <div role="radiogroup" aria-label={picker.label} className="bg-bar">
      <span className="bg-bar-title">{picker.label}</span>
      {picker.choices.map((choice) => (
        <label key={choice.id ?? 'none'} title={choice.hint} className="bg-check">
          <input
            type="radio"
            name={group}
            checked={choice.checked}
            onChange={() => onAction({ type: 'layer', id: choice.id })}
          />
          {choice.label}
        </label>
      ))}
      <LayerControls controls={picker.controls} onAction={onAction} />
    </div>
  );
}
