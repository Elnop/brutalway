import { useId } from 'react';
import type { ReactElement } from 'react';
import type {
  LayerControl,
  LayerControlGroup,
  LayerPickerModel,
  ViewAction,
} from '#src/features/app/AppTypes.ts';

type LayerPickerProps = { picker: LayerPickerModel; onAction: (action: ViewAction) => void };

type LayerControlsProps = {
  controls: LayerControl[];
  onAction: (action: ViewAction) => void;
};

type ControlInputProps = {
  control: LayerControl;
  name?: string;
  onAction: LayerControlsProps['onAction'];
};

function ControlInput({ control, name, onAction }: ControlInputProps): ReactElement {
  return (
    <label title={control.hint} className="bg-check">
      <input
        type={control.type ?? 'checkbox'}
        {...(name === undefined ? {} : { name })}
        checked={control.checked}
        onChange={() => onAction(control.action)}
      />
      {control.label}
    </label>
  );
}

type ControlGroupProps = { group: LayerControlGroup; onAction: LayerControlsProps['onAction'] };

function ControlGroup({ group, onAction }: ControlGroupProps): ReactElement {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={group.label} className="bg-bar">
      <span className="bg-bar-title">{group.label}</span>
      {group.controls.map((control) => (
        <ControlInput key={control.id} control={control} name={name} onAction={onAction} />
      ))}
    </div>
  );
}

function LayerControls({ controls, onAction }: LayerControlsProps): ReactElement[] {
  return controls.map((control) => (
    <ControlInput key={control.id} control={control} onAction={onAction} />
  ));
}

export function LayerPicker({ picker, onAction }: LayerPickerProps): ReactElement {
  const group = useId();
  return (
    <>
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
      {picker.groups.map((controlGroup) => (
        <ControlGroup key={controlGroup.label} group={controlGroup} onAction={onAction} />
      ))}
    </>
  );
}
