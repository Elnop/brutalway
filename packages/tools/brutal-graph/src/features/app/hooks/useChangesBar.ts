import { useCallback } from 'react';
import type { ComparisonOutcome } from '#src/features/app/AppTypes.ts';
import type {
  ChangesBarModel,
  ChangesContainerProps,
} from '#src/features/app/components/ComponentTypes.ts';
import { useCommits } from '#src/features/app/hooks/useCommits.ts';
import { commitNavigation } from '#src/features/app/lib/commitNavigation.ts';
import { comparisonTitle } from '#src/features/app/lib/comparisonTitle.ts';
import { sourceFragment } from '#src/features/app/lib/sourceFragment.ts';
import type { ComparisonSource } from '#src/shared/graph-format/GraphTypes.ts';

type BarScope = {
  app: ChangesContainerProps;
  source: ComparisonSource;
  outcome: ComparisonOutcome | null;
};

export function useChangesBar({ app, source, outcome }: BarScope): ChangesBarModel | null {
  const { link } = app;
  const model = outcome !== null && 'model' in outcome ? outcome.model : null;
  const head = model?.comparison.diff.head.commit ?? null;
  const commits = useCommits(app.capabilities.listCommits, head);
  const onGo = useCallback(
    (sha: string | null) => {
      if (sha !== null) {
        link.onWrite('push', sourceFragment(link.fragment, { kind: 'commit', sha }));
      }
    },
    [link],
  );
  if (model === null) {
    return null;
  }
  return {
    title: comparisonTitle(model.comparison.diff),
    navigation: commitNavigation(commits, head, source.kind),
    commits,
    current: source.kind === 'commit' ? source.sha : null,
    truncated: model.comparison.truncated === true,
    onGo,
  };
}
