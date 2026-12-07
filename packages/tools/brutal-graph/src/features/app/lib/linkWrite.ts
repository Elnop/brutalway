import type {
  LinkTarget,
  LayerScope,
  LinkWrite,
  UrlViewState,
  WrittenLink,
} from '#src/features/app/AppTypes.ts';
import { historyMode } from '#src/features/app/lib/historyMode.ts';
import { simpleCodec } from '#src/features/app/lib/simpleCodec.ts';
import { formatFragment } from '#src/shared/fragment-format/lib/formatFragment.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function writtenLink(
  view: string,
  state: UrlViewState,
  graph: Graph,
  scope: LayerScope,
): WrittenLink {
  return {
    routed: { ...state, view },
    fragment: formatFragment(view, simpleCodec(scope).serialize(state, graph)),
  };
}

export function linkWrite(
  last: WrittenLink,
  target: LinkTarget,
  appliedOver: UrlViewState | null,
): LinkWrite {
  if (target.state === appliedOver) {
    return { write: null, written: last };
  }
  const written = writtenLink(target.view, target.state, target.graph, target.scope);
  if (written.fragment === last.fragment) {
    return { write: null, written: last };
  }
  return { write: historyMode(last.routed, written.routed), written };
}
