import { Fragment } from 'react';
import type { ReactElement } from 'react';
import type {
  ViewDeclaration,
  ViewRenderProps,
} from '#src/features/root/components/ComponentTypes.ts';

type ViewHostProps = { view: ViewDeclaration; props: ViewRenderProps };

export function ViewHost({ view, props }: ViewHostProps): ReactElement {
  return <Fragment key={view.id}>{view.render(props)}</Fragment>;
}
