import { useId } from 'react';
import type { ReactElement } from 'react';
import type { LayerPickerModel, ViewAction } from '#src/features/app/AppTypes.ts';

type LayerPickerProps = { picker: LayerPickerModel; onAction: (action: ViewAction) => void };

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
    </div>
  );
}
