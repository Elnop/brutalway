import type { LinkSync, SyncMemory, WrittenLink } from '#src/features/app/AppTypes.ts';
import type { LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';
import { linkState } from '#src/features/app/lib/linkState.ts';
import { linkWrite, writtenLink } from '#src/features/app/lib/linkWrite.ts';
import { readLink } from '#src/features/app/lib/readLink.ts';

function rememberReporting({
  link,
  graph,
  state,
  scope,
}: LinkSync & { link: LinkBinding }): SyncMemory {
  const last = writtenLink(link.view, state, graph, scope);
  const { ignored } = readLink(link.fragment, graph, scope);
  if (ignored.length > 0) {
    link.onIgnored(ignored, last.fragment);
  }
  return { revision: link.revision, last, appliedOver: null };
}

function applyLink({
  link,
  graph,
  state,
  dispatch,
  scope,
}: LinkSync & { link: LinkBinding }): SyncMemory {
  const { state: url, ignored } = readLink(link.fragment, graph, scope);
  dispatch({ type: 'link', state: url });
  const last = writtenLink(link.view, linkState(graph, state, url), graph, scope);
  if (ignored.length > 0) {
    link.onIgnored(ignored, last.fragment);
  }
  return { revision: link.revision, last, appliedOver: state };
}

function writeLink(
  link: LinkBinding,
  memory: SyncMemory & { last: WrittenLink },
  sync: LinkSync,
): SyncMemory {
  const decision = linkWrite(
    memory.last,
    { view: link.view, state: sync.state, graph: sync.graph, scope: sync.scope },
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
    return rememberReporting({ ...sync, link });
  }
  if (current.revision !== link.revision) {
    return applyLink({ ...sync, link });
  }
  return writeLink(link, { ...current, last: current.last }, sync);
}
