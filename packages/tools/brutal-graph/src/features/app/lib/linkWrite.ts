import type { LinkWrite, UrlViewState, WrittenLink } from '#src/features/app/AppTypes.ts';
import { historyMode } from '#src/features/app/lib/historyMode.ts';
import { simpleCodec } from '#src/features/app/lib/simpleCodec.ts';
import { formatFragment } from '#src/features/app/lib/formatFragment.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function writtenLink(view: string, state: UrlViewState, graph: Graph): WrittenLink {
  return {
    routed: { ...state, view },
    fragment: formatFragment(view, simpleCodec().serialize(state, graph)),
  };
}

export function linkWrite(
  last: WrittenLink,
  view: string,
  state: UrlViewState,
  graph: Graph,
): LinkWrite {
  const written = writtenLink(view, state, graph);
  if (written.fragment === last.fragment) {
    return { write: null, written: last };
  }
  return { write: historyMode(last.routed, written.routed), written };
}
