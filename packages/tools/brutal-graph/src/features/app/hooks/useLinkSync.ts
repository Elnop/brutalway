import { useEffect, useRef } from 'react';
import type { ViewAction, ViewState, WrittenLink } from '#src/features/app/AppTypes.ts';
import type { LinkBinding } from '#src/features/app/components/ComponentTypes.ts';
import { linkState } from '#src/features/app/lib/linkState.ts';
import { linkWrite, writtenLink } from '#src/features/app/lib/linkWrite.ts';
import { simpleCodec } from '#src/features/app/lib/simpleCodec.ts';
import { parseFragment } from '#src/features/app/lib/parseFragment.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type LinkSync = {
  link: LinkBinding | undefined;
  graph: Graph;
  state: ViewState;
  dispatch: (action: ViewAction) => void;
};

function applyLink({
  link,
  graph,
  state,
  dispatch,
}: LinkSync & { link: LinkBinding }): WrittenLink {
  const parsed = simpleCodec().parse(parseFragment(link.fragment).record, graph);
  dispatch({ type: 'link', state: parsed.state });
  if (parsed.ignored.length > 0) {
    link.onIgnored(parsed.ignored);
  }
  return writtenLink(link.view, linkState(graph, state, parsed.state), graph);
}

function writeLink(link: LinkBinding, last: WrittenLink, sync: LinkSync): WrittenLink {
  const decision = linkWrite(last, link.view, sync.state, sync.graph);
  if (decision.write !== null) {
    link.onWrite(decision.write, decision.written.fragment);
  }
  return decision.written;
}

type SyncMemory = { revision: number | null; last: WrittenLink | null };

export function useLinkSync(sync: LinkSync): void {
  const memory = useRef<SyncMemory>({ revision: null, last: null });
  const { link, graph, state, dispatch } = sync;
  useEffect(() => {
    if (link === undefined) {
      return;
    }
    const { last, revision } = memory.current;
    memory.current =
      last === null || revision !== link.revision
        ? { revision: link.revision, last: applyLink({ link, graph, state, dispatch }) }
        : { revision, last: writeLink(link, last, { link, graph, state, dispatch }) };
  }, [link, graph, state, dispatch]);
}
