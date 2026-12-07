import type { LayerScope, UrlViewState } from '#src/features/app/AppTypes.ts';
import { parseFragment } from '#src/shared/fragment-format/lib/parseFragment.ts';
import { simpleCodec } from '#src/features/app/lib/simpleCodec.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function readLink(
  fragment: string,
  graph: Graph,
  scope: LayerScope,
): { state: UrlViewState; ignored: string[] } {
  return simpleCodec(scope).parse(parseFragment(fragment).record, graph);
}
