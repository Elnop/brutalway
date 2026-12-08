import type { ReactElement } from 'react';
import { CYCLES_TEXTS } from '#src/features/app/configs/AppConfig.ts';
import type { CyclesBinding } from '#src/features/app/AppTypes.ts';
import type { CyclesContainerProps } from '#src/features/app/components/ComponentTypes.ts';
import { CycleRing } from '#src/features/app/components/presenters/CycleRing.tsx';
import { FindingList } from '#src/features/app/components/presenters/FindingList.tsx';
import { FindingSelect } from '#src/features/app/components/presenters/FindingSelect.tsx';
import { cyclesRows } from '#src/features/app/lib/cyclesRows.ts';

type CyclesListProps = { binding: CyclesBinding };

type CyclesSelectProps = { binding: CyclesBinding };

type CyclesDrawingProps = { app: CyclesContainerProps; binding: CyclesBinding };

export function CyclesList({ binding }: CyclesListProps): ReactElement {
  return (
    <FindingList
      label={CYCLES_TEXTS.list}
      rows={cyclesRows(binding.model)}
      current={binding.model.index}
      onPick={(cycle) => binding.dispatch({ type: 'pick', cycle })}
    />
  );
}

export function CyclesSelect({ binding }: CyclesSelectProps): ReactElement {
  return (
    <FindingSelect
      label={CYCLES_TEXTS.choose}
      rows={cyclesRows(binding.model)}
      current={binding.model.index}
      onPick={(cycle) => binding.dispatch({ type: 'pick', cycle })}
    />
  );
}

export function CyclesDrawing({ app, binding }: CyclesDrawingProps): ReactElement | null {
  const { drawing } = binding.model;
  return drawing === null ? null : (
    <CycleRing
      graph={app.graph}
      drawing={drawing}
      selected={binding.state.selected}
      onSelect={(file) => binding.dispatch({ type: 'select', file })}
    />
  );
}
