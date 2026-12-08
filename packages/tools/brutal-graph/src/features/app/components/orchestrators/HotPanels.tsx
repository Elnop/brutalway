import { useMemo } from 'react';
import type { ReactElement } from 'react';
import { HOT_TEXTS } from '#src/features/app/AppConfig.ts';
import type { HotActions, HotBinding, HotPaging } from '#src/features/app/AppTypes.ts';
import type { HotContainerProps } from '#src/features/app/components/ComponentTypes.ts';
import { FindingList } from '#src/features/app/components/presenters/FindingList.tsx';
import { FindingNav } from '#src/features/app/components/presenters/FindingNav.tsx';
import { FindingSelect } from '#src/features/app/components/presenters/FindingSelect.tsx';
import { InfoPanel } from '#src/features/app/components/presenters/InfoPanel.tsx';
import { MeasureControl } from '#src/features/app/components/presenters/MeasureControl.tsx';
import { MoreButton } from '#src/features/app/components/presenters/MoreButton.tsx';
import { filePanel } from '#src/features/app/lib/filePanel.ts';
import { hotListRows } from '#src/features/app/lib/hotListRows.ts';
import { hotSelectRows } from '#src/features/app/lib/hotSelectRows.ts';

type HotPanelProps = { app: HotContainerProps; binding: HotBinding; paging: HotPaging };

type HotSelectProps = { app: HotContainerProps; binding: HotBinding };

type HotDetailsProps = { app: HotContainerProps; binding: HotBinding; actions: HotActions };

type HotFootProps = { binding: HotBinding; actions: HotActions };

function pick(binding: HotBinding, index: number): void {
  const row = binding.model.rows[index];
  if (row !== undefined) {
    binding.dispatch({ type: 'pick', file: row.file });
  }
}

export function HotList({ app, binding, paging }: HotPanelProps): ReactElement {
  const { model, state } = binding;
  const more = paging.visible < model.rows.length;
  const rows = useMemo(
    () => hotListRows(app.graph, model.rows, paging.visible),
    [app.graph, model.rows, paging.visible],
  );
  return (
    <div className="bg-hot-side">
      <MeasureControl
        value={state.measure}
        onChange={(measure) => binding.dispatch({ type: 'measure', measure })}
      />
      <FindingList
        label={HOT_TEXTS.list}
        rows={rows}
        current={model.index}
        onPick={(index) => pick(binding, index)}
        after={more && <MoreButton onMore={paging.onMore} />}
      />
    </div>
  );
}

export function HotSelect({ app, binding }: HotSelectProps): ReactElement {
  const { rows } = binding.model;
  const choices = useMemo(
    () => hotSelectRows(hotListRows(app.graph, rows, rows.length)),
    [app.graph, rows],
  );
  return (
    <FindingSelect
      label={HOT_TEXTS.choose}
      rows={choices}
      current={binding.model.index}
      onPick={(index) => pick(binding, index)}
    />
  );
}

export function HotDetails({ app, binding, actions }: HotDetailsProps): ReactElement | null {
  const { selected, showTests } = binding.state;
  return selected === null ? null : (
    <InfoPanel
      info={filePanel(app.graph, selected, !showTests)}
      sources={app.sources}
      onAction={actions.onInfo}
    />
  );
}

export function HotFoot({ binding, actions }: HotFootProps): ReactElement {
  return (
    <div className="bg-find-actions">
      <FindingNav
        position={binding.model.position}
        previousLabel={HOT_TEXTS.previous}
        nextLabel={HOT_TEXTS.next}
        onStep={(by) => binding.dispatch({ type: 'step', by })}
      />
      {actions.onJump !== null && (
        <button type="button" className="bg-action" onClick={actions.onJump}>
          {HOT_TEXTS.jump}
        </button>
      )}
    </div>
  );
}
