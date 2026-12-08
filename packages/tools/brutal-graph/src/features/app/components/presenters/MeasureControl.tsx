import { useId } from 'react';
import type { ReactElement } from 'react';
import { HOT_MEASURE_CHOICES, HOT_TEXTS } from '#src/features/app/configs/AppConfig.ts';
import type { HotMeasure } from '#src/features/app/AppTypes.ts';

type MeasureControlProps = { value: HotMeasure; onChange: (measure: HotMeasure) => void };

export function MeasureControl({ value, onChange }: MeasureControlProps): ReactElement {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={HOT_TEXTS.measure} className="bg-hot-measure">
      {HOT_MEASURE_CHOICES.map((choice) => (
        <label key={choice.id} className="bg-hot-choice">
          <input
            type="radio"
            name={name}
            checked={choice.id === value}
            onChange={() => onChange(choice.id)}
          />
          <span>{choice.label}</span>
        </label>
      ))}
    </div>
  );
}
