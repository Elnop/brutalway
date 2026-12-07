import type { LinkBinding, LinkSync, SyncMemory, WrittenLink } from '#src/features/app/AppTypes.ts';
import { linkState } from '#src/features/app/lib/linkState.ts';
import { linkWrite, writtenLink } from '#src/features/app/lib/linkWrite.ts';
import { readLink } from '#src/features/app/lib/readLink.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function reportIgnored(link: LinkBinding, graph: Graph): void {
  const { ignored } = readLink(link.fragment, graph);
  if (ignored.length > 0) {
    link.onIgnored(ignored);
  }
}

function remember({ link, graph, state }: LinkSync & { link: LinkBinding }): SyncMemory {
  return {
    revision: link.revision,
    last: writtenLink(link.view, state, graph),
    appliedOver: null,
  };
}

function applyLink({ link, graph, state, dispatch }: LinkSync & { link: LinkBinding }): SyncMemory {
  const { state: url, ignored } = readLink(link.fragment, graph);
  dispatch({ type: 'link', state: url });
  if (ignored.length > 0) {
    link.onIgnored(ignored);
  }
  return {
    revision: link.revision,
    last: writtenLink(link.view, linkState(graph, state, url), graph),
    appliedOver: state,
  };
}

function writeLink(
  link: LinkBinding,
  memory: SyncMemory & { last: WrittenLink },
  sync: LinkSync,
): SyncMemory {
  const decision = linkWrite(
    memory.last,
    { view: link.view, state: sync.state, graph: sync.graph },
    memory.appliedOver,
  );
  if (decision.write !== null) {
    link.onWrite(decision.write, decision.written.fragment);
  }
  return {
    revision: memory.revision,
    last: decision.written,
    appliedOver: sync.state === memory.appliedOver ? memory.appliedOver : null,
  };
}

export function nextMemory(current: SyncMemory, link: LinkBinding, sync: LinkSync): SyncMemory {
  if (current.last === null) {
    reportIgnored(link, sync.graph);
    return remember({ ...sync, link });
  }
  if (current.revision !== link.revision) {
    return applyLink({ ...sync, link });
  }
  return writeLink(link, { ...current, last: current.last }, sync);
}
