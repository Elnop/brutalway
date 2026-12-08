import { useEffect, useRef, useState } from 'react';
import type { CodecMemory, FindingCodec } from '#src/features/app/AppTypes.ts';
import { codecStep } from '#src/features/app/lib/codecStep.ts';
import type { LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';
import { parseFragment } from '#src/shared/fragment-format/lib/parseFragment.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function useCodecState<S>(
  codec: FindingCodec<S>,
  graph: Graph,
  link: LinkBinding,
): [S, (next: (current: S) => S) => void] {
  const [state, setState] = useState(
    () => codec.parse(parseFragment(link.fragment).record, graph).state,
  );
  const memory = useRef<CodecMemory>({ revision: null, fragment: null });
  useEffect(() => {
    const step = codecStep(memory.current, { codec, graph, link, state });
    memory.current = step.memory;
    if (step.apply !== null) {
      setState(step.apply);
    }
    if (step.write !== null) {
      link.onWrite(step.write.mode, step.write.fragment);
    }
    if (step.ignored !== null) {
      link.onIgnored(step.ignored.items, step.ignored.cleaned);
    }
  }, [codec, graph, link, state]);
  return [state, setState];
}
