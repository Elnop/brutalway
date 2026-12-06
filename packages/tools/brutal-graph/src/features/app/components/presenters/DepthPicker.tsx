import type { ReactElement } from 'react';
import type { DepthBar, ViewAction } from '#src/features/app/AppTypes.ts';

type DepthPickerProps = { bar: DepthBar; onAction: (action: ViewAction) => void };

export function DepthPicker({ bar, onAction }: DepthPickerProps): ReactElement {
  return (
    <div role="group" aria-label="Profondeur du focus" className="bg-bar">
      <span className="bg-bar-title">Profondeur</span>
      {bar.choices.map((choice) => (
        <button
          key={choice.label}
          type="button"
          aria-pressed={choice.pressed}
          title={choice.title}
          className={`bg-bar-button${choice.pressed ? ' bg-pressed' : ''}`}
          onClick={() => onAction({ type: 'depth', depth: choice.depth })}
        >
          {choice.label}
        </button>
      ))}
      <span className="bg-mono bg-bar-text">{bar.text}</span>
    </div>
  );
}
