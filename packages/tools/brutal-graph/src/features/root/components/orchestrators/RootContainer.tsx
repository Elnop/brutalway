import type { ReactElement } from 'react';
import type {
  GraphRootContainerProps,
  GraphRootModel,
} from '#src/features/root/components/ComponentTypes.ts';
import { CopyContainer } from '#src/features/root/components/orchestrators/CopyContainer.tsx';
import { Landing } from '#src/features/root/components/presenters/Landing.tsx';
import { LinkNotice } from '#src/features/root/components/presenters/LinkNotice.tsx';
import { ViewHost } from '#src/features/root/components/presenters/ViewHost.tsx';
import { useGraphRoot } from '#src/features/root/hooks/useGraphRoot.ts';
import { landingFigures } from '#src/features/root/lib/landingFigures.ts';

type RootBodyProps = {
  props: GraphRootContainerProps;
  root: GraphRootModel;
  copyButton: ReactElement;
};

function ViewScreen({ props, root, copyButton }: RootBodyProps): ReactElement | null {
  if (root.route.kind !== 'view') {
    return null;
  }
  const trailing = (
    <>
      {copyButton}
      {props.trailing}
    </>
  );
  const { graph, leading } = props;
  const render = { graph, title: root.title, leading, trailing, link: root.link };
  return <ViewHost view={root.route.view} props={{ ...render, onHome: root.goHome }} />;
}

function RootBody(body: RootBodyProps): ReactElement {
  const { props, root, copyButton } = body;
  return root.route.kind === 'view' ? (
    <ViewScreen {...body} />
  ) : (
    <Landing
      name={root.title}
      figures={landingFigures(props.graph)}
      entries={root.entries}
      actions={copyButton}
      onOpen={root.openEntry}
    />
  );
}

export function RootContainer(props: GraphRootContainerProps): ReactElement {
  const root = useGraphRoot(props);
  const local = props.linkScope === 'local';
  const copyButton = <CopyContainer shareUrl={props.shareUrl} local={local} />;
  return (
    <div className="bg-root">
      <RootBody props={props} root={root} copyButton={copyButton} />
      {root.notice.notice !== null && (
        <LinkNotice notice={root.notice.notice} onDismiss={root.notice.dismiss} />
      )}
    </div>
  );
}
