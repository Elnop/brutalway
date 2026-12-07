import { NO_LAYERS } from '#src/features/app/AppConfig.ts';
import type { AppInput } from '#src/features/app/AppTypes.ts';
import type { GraphAppProps } from '#src/features/app/components/ComponentTypes.ts';

export function appInput(app: GraphAppProps): AppInput {
  return {
    graph: app.graph,
    title: app.title ?? app.graph.repo.label,
    scope: app.layers ?? NO_LAYERS,
    ...(app.link === undefined ? {} : { link: app.link }),
  };
}
