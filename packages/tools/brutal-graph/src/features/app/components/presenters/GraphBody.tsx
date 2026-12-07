import type { ReactElement } from 'react';
import type { GraphViewModel } from '#src/features/app/components/ComponentTypes.ts';
import { GraphStage } from '#src/features/app/components/presenters/GraphStage.tsx';
import { InfoPanel } from '#src/features/app/components/presenters/InfoPanel.tsx';
import { TreePanel } from '#src/features/app/components/presenters/TreePanel.tsx';
import type { SourceProvider } from '#src/shared/source-provider/SourceProviderTypes.ts';

type GraphBodyProps = { view: GraphViewModel; sources: SourceProvider | undefined };

export function GraphBody({ view, sources }: GraphBodyProps): ReactElement {
  const { chrome, state, dispatch } = view;
  return (
    <div className="bg-body">
      {state.showTree && <TreePanel tree={chrome.tree} onAction={dispatch} />}
      <GraphStage
        scene={view.scene}
        chrome={chrome}
        state={state}
        actions={view.actions}
        onAction={dispatch}
        onBudgetChange={view.onBudgetChange}
      />
      {state.showInfo && <InfoPanel info={chrome.info} sources={sources} onAction={dispatch} />}
    </div>
  );
}
