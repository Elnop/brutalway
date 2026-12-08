import { useCallback, useMemo } from 'react';
import type { CyclesBinding, CyclesEvent } from '#src/features/app/AppTypes.ts';
import { useCodecState } from '#src/features/app/hooks/useCodecState.ts';
import { cyclesCodec } from '#src/features/app/lib/cyclesCodec.ts';
import { cyclesModel } from '#src/features/app/lib/cyclesModel.ts';
import { cyclesState } from '#src/features/app/lib/cyclesState.ts';
import type { LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const CODEC = cyclesCodec();

export function useCyclesModel(graph: Graph, link: LinkBinding): CyclesBinding {
  const [state, update] = useCodecState(CODEC, graph, link);
  const model = useMemo(() => cyclesModel(graph, state), [graph, state]);
  const dispatch = useCallback(
    (event: CyclesEvent) => update((current) => cyclesState(graph, current, event)),
    [graph, update],
  );
  return { state, model, dispatch };
}
