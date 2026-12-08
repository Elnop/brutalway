import type { ReactElement } from 'react';
import type { SelectionBinding, SteppingBinding, ViewAction } from '#src/features/app/AppTypes.ts';
import { FindingNav } from '#src/features/app/components/presenters/FindingNav.tsx';
import { InfoPanel } from '#src/features/app/components/presenters/InfoPanel.tsx';
import { filePanel } from '#src/features/app/lib/filePanel.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';
import type { SourceProvider } from '#src/shared/source-provider/SourceProviderTypes.ts';

type FindingFootProps = {
  binding: SteppingBinding;
  texts: { previous: string; next: string; jump: string };
  onJump: (() => void) | null;
};

type FileDetailsProps = {
  graph: Graph;
  binding: SelectionBinding;
  sources: SourceProvider | undefined;
  onAction: (action: ViewAction) => void;
};

export function FindingFoot({ binding, texts, onJump }: FindingFootProps): ReactElement {
  return (
    <div className="bg-find-actions">
      <FindingNav
        position={binding.model.position}
        previousLabel={texts.previous}
        nextLabel={texts.next}
        onStep={(by) => binding.dispatch({ type: 'step', by })}
      />
      {onJump !== null && (
        <button type="button" className="bg-action" onClick={onJump}>
          {texts.jump}
        </button>
      )}
    </div>
  );
}

export function FileDetails({
  graph,
  binding,
  sources,
  onAction,
}: FileDetailsProps): ReactElement | null {
  const { selected, showTests } = binding.state;
  return selected === null ? null : (
    <InfoPanel
      info={filePanel(graph, selected, !showTests)}
      sources={sources}
      onAction={onAction}
    />
  );
}
