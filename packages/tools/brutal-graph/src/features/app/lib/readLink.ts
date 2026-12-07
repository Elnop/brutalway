import type { UrlViewState } from '#src/features/app/AppTypes.ts';
import { parseFragment } from '#src/shared/fragment-format/lib/parseFragment.ts';
import { simpleCodec } from '#src/features/app/lib/simpleCodec.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function readLink(
  fragment: string,
  graph: Graph,
): { state: UrlViewState; ignored: string[] } {
  return simpleCodec().parse(parseFragment(fragment).record, graph);
}
