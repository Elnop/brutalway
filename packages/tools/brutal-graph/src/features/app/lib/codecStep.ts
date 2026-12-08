import type { CodecInput, CodecMemory, CodecStep } from '#src/features/app/AppTypes.ts';
import { formatFragment } from '#src/shared/fragment-format/lib/formatFragment.ts';
import { parseFragment } from '#src/shared/fragment-format/lib/parseFragment.ts';

function findingOf<S>(input: CodecInput<S>, fragment: string | null): string {
  const { codec, graph } = input;
  const { state } = codec.parse(parseFragment(fragment ?? '').record, graph);
  return codec.finding(state, graph);
}

function fragmentOf<S>(input: CodecInput<S>, state: S): string {
  return formatFragment(input.link.view, input.codec.serialize(state, input.graph));
}

function readLink<S>(input: CodecInput<S>): CodecStep<S> {
  const { codec, graph, link } = input;
  const parsed = codec.parse(parseFragment(link.fragment).record, graph);
  const cleaned = fragmentOf(input, parsed.state);
  return {
    memory: { revision: link.revision, fragment: cleaned },
    apply: parsed.state,
    write: null,
    ignored: parsed.ignored.length === 0 ? null : { items: parsed.ignored, cleaned },
  };
}

function writeState<S>(memory: CodecMemory, input: CodecInput<S>): CodecStep<S> {
  const fragment = fragmentOf(input, input.state);
  if (fragment === memory.fragment) {
    return { memory, apply: null, write: null, ignored: null };
  }
  const moved = findingOf(input, fragment) !== findingOf(input, memory.fragment);
  return {
    memory: { revision: memory.revision, fragment },
    apply: null,
    write: { mode: moved ? 'push' : 'replace', fragment },
    ignored: null,
  };
}

export function codecStep<S>(memory: CodecMemory, input: CodecInput<S>): CodecStep<S> {
  if (memory.revision === null) {
    return { ...readLink(input), apply: null };
  }
  return memory.revision === input.link.revision ? writeState(memory, input) : readLink(input);
}
