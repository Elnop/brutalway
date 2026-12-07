import type {
  GraphRootContainerProps,
  GraphRootModel,
} from '#src/features/root/components/ComponentTypes.ts';
import { useFragmentLocation } from '#src/features/root/hooks/useFragmentLocation.ts';
import { useRootNavigation } from '#src/features/root/hooks/useRootNavigation.ts';
import { useRootNotice } from '#src/features/root/hooks/useRootNotice.ts';
import { useRootRouting } from '#src/features/root/hooks/useRootRouting.ts';
import { useViewLink } from '#src/features/root/hooks/useViewLink.ts';

export function useGraphRoot(props: GraphRootContainerProps): GraphRootModel {
  const location = useFragmentLocation(props.initialFragment);
  const routing = useRootRouting({ ...props, fragment: location.fragment });
  const notice = useRootNotice(routing.route, location.replace);
  const view = routing.route.kind === 'view' ? routing.route.view.id : '';
  const link = useViewLink({ view, location, ignore: notice.ignore });
  return {
    ...routing,
    ...useRootNavigation(location.push, props.preferredItems),
    title: props.title ?? props.graph.repo.label,
    notice,
    link,
  };
}
