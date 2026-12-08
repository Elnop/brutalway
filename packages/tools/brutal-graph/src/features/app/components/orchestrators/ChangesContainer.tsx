import type { ReactElement } from 'react';
import { CHANGES_TEXTS } from '#src/features/app/configs/AppConfig.ts';
import type { ChangesModel, ComparisonOutcome } from '#src/features/app/AppTypes.ts';
import type {
  ChangesBarModel,
  ChangesContainerProps,
} from '#src/features/app/components/ComponentTypes.ts';
import { AppContainer } from '#src/features/app/components/orchestrators/AppContainer.tsx';
import { ChangesBar } from '#src/features/app/components/presenters/ChangesBar.tsx';
import { ChangesFrame } from '#src/features/app/components/presenters/ChangesFrame.tsx';
import { ChangesMessage } from '#src/features/app/components/presenters/ChangesMessage.tsx';
import { ChangesNotice } from '#src/features/app/components/presenters/ChangesNotice.tsx';
import { useChangesBar } from '#src/features/app/hooks/useChangesBar.ts';
import { useChangesScope } from '#src/features/app/hooks/useChangesScope.ts';
import { useChangesSource } from '#src/features/app/hooks/useChangesSource.ts';
import { useComparison } from '#src/features/app/hooks/useComparison.ts';
import { useIgnoredNotice } from '#src/features/app/hooks/useIgnoredNotice.ts';
import { changesContext } from '#src/features/app/lib/changesContext.ts';
import { emptyMessage } from '#src/features/app/lib/comparisonTitle.ts';
import { onlyTestsChanged } from '#src/features/app/lib/onlyTestsChanged.ts';
import { readLink } from '#src/features/app/lib/readLink.ts';
import { withTestsShown } from '#src/features/app/lib/withTestsShown.ts';
import { hasDependencyChanges } from '#src/features/app/lib/hasDependencyChanges.ts';
import type { LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';
import type { ParsedSource } from '#src/shared/graph-format/GraphTypes.ts';

type Slots = Pick<ChangesContainerProps, 'title' | 'sources' | 'leading' | 'trailing'>;

function slotsOf(app: ChangesContainerProps): Slots {
  return {
    ...(app.title === undefined ? {} : { title: app.title }),
    ...(app.sources === undefined ? {} : { sources: app.sources }),
    ...(app.leading === undefined ? {} : { leading: app.leading }),
    ...(app.trailing === undefined ? {} : { trailing: app.trailing }),
  };
}

function testsAction(link: LinkBinding): { label: string; onClick: () => void } {
  return {
    label: CHANGES_TEXTS.showTests,
    onClick: () => link.onWrite('replace', withTestsShown(link.fragment)),
  };
}

type ReadyProps = {
  app: ChangesContainerProps;
  model: ChangesModel;
  parsed: ParsedSource;
  bar: ChangesBarModel;
};

function ChangesReady({ app, model, parsed, bar }: ReadyProps): ReactElement {
  const { scope, link, sources } = useChangesScope(app, model, parsed);
  const { diff } = model.comparison;
  if (!hasDependencyChanges(diff)) {
    return <ChangesNotice onHome={app.onHome} bar={bar} text={emptyMessage(diff)} />;
  }
  if (onlyTestsChanged(model, readLink(link.fragment, model.graph, scope).state)) {
    const text = CHANGES_TEXTS.onlyTests;
    return <ChangesNotice onHome={app.onHome} bar={bar} text={text} action={testsAction(link)} />;
  }
  return (
    <AppContainer
      graph={model.graph}
      layers={scope}
      link={link}
      onHome={app.onHome}
      banner={<ChangesBar bar={bar} />}
      exportContext={changesContext(parsed.source, model.comparison)}
      {...slotsOf(app)}
      {...(sources === undefined ? {} : { sources })}
    />
  );
}

type ScreenProps = {
  app: ChangesContainerProps;
  parsed: ParsedSource;
  outcome: ComparisonOutcome | null;
  bar: ChangesBarModel | null;
};

function ChangesScreen({ app, parsed, outcome, bar }: ScreenProps): ReactElement {
  if (outcome !== null && 'model' in outcome && bar !== null) {
    return <ChangesReady app={app} model={outcome.model} parsed={parsed} bar={bar} />;
  }
  const text = outcome !== null && 'error' in outcome ? outcome.error : CHANGES_TEXTS.loading;
  return (
    <ChangesFrame onHome={app.onHome}>
      <ChangesMessage text={text} />
    </ChangesFrame>
  );
}

export function ChangesContainer(app: ChangesContainerProps): ReactElement {
  const parsed = useChangesSource(app.link);
  const outcome = useComparison(parsed.source, app.capabilities.loadComparison);
  const bar = useChangesBar({ app, source: parsed.source, outcome });
  useIgnoredNotice(app.link, parsed);
  return <ChangesScreen app={app} parsed={parsed} outcome={outcome} bar={bar} />;
}
