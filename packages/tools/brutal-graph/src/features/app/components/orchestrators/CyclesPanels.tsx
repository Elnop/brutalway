import type { ReactElement } from 'react';
import { CYCLES_TEXTS } from '#src/features/app/AppConfig.ts';
import type { CyclesActions, CyclesBinding } from '#src/features/app/AppTypes.ts';
import type { CyclesContainerProps } from '#src/features/app/components/ComponentTypes.ts';
import { CycleRing } from '#src/features/app/components/presenters/CycleRing.tsx';
import { FindingList } from '#src/features/app/components/presenters/FindingList.tsx';
import { FindingNav } from '#src/features/app/components/presenters/FindingNav.tsx';
import { FindingSelect } from '#src/features/app/components/presenters/FindingSelect.tsx';
import { InfoPanel } from '#src/features/app/components/presenters/InfoPanel.tsx';
import { cyclesRows } from '#src/features/app/lib/cyclesRows.ts';
import { filePanel } from '#src/features/app/lib/filePanel.ts';

type CyclesListProps = { binding: CyclesBinding };

type CyclesSelectProps = { binding: CyclesBinding };

type CyclesDrawingProps = { app: CyclesContainerProps; binding: CyclesBinding };

type CyclesDetailsProps = {
  app: CyclesContainerProps;
  binding: CyclesBinding;
  actions: CyclesActions;
};

type CyclesFootProps = { binding: CyclesBinding; actions: CyclesActions };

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

export function CyclesDetails({ app, binding, actions }: CyclesDetailsProps): ReactElement | null {
  const { selected, showTests } = binding.state;
  return selected === null ? null : (
    <InfoPanel
      info={filePanel(app.graph, selected, !showTests)}
      sources={app.sources}
      onAction={actions.onInfo}
    />
  );
}

export function CyclesFoot({ binding, actions }: CyclesFootProps): ReactElement {
  return (
    <div className="bg-find-actions">
      <FindingNav
        position={binding.model.position}
        previousLabel={CYCLES_TEXTS.previous}
        nextLabel={CYCLES_TEXTS.next}
        onStep={(by) => binding.dispatch({ type: 'step', by })}
      />
      {actions.onJump !== null && (
        <button type="button" className="bg-action" onClick={actions.onJump}>
          {CYCLES_TEXTS.jump}
        </button>
      )}
    </div>
  );
}
