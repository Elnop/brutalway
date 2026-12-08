import { useMemo } from 'react';
import type { ReactElement } from 'react';
import { HOT_TEXTS } from '#src/features/app/configs/AppConfig.ts';
import type { HotBinding, HotPaging } from '#src/features/app/AppTypes.ts';
import type { HotContainerProps } from '#src/features/app/components/ComponentTypes.ts';
import { FindingList } from '#src/features/app/components/presenters/FindingList.tsx';
import { FindingSelect } from '#src/features/app/components/presenters/FindingSelect.tsx';
import { MeasureControl } from '#src/features/app/components/presenters/MeasureControl.tsx';
import { MoreButton } from '#src/features/app/components/presenters/MoreButton.tsx';
import { hotListRows } from '#src/features/app/lib/hotListRows.ts';
import { hotSelectRows } from '#src/features/app/lib/hotSelectRows.ts';

type HotPanelProps = { app: HotContainerProps; binding: HotBinding; paging: HotPaging };

type HotSelectProps = { app: HotContainerProps; binding: HotBinding };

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
