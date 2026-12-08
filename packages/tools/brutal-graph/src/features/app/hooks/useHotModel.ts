import { useCallback, useMemo } from 'react';
import type { HotBinding, HotEvent } from '#src/features/app/AppTypes.ts';
import { useCodecState } from '#src/features/app/hooks/useCodecState.ts';
import { hotCodec } from '#src/features/app/lib/hotCodec.ts';
import { hotModel } from '#src/features/app/lib/hotModel.ts';
import { hotState } from '#src/features/app/lib/hotState.ts';
import type { LinkBinding } from '#src/shared/fragment-format/FragmentTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const CODEC = hotCodec();

export function useHotModel(graph: Graph, link: LinkBinding): HotBinding {
  const [state, update] = useCodecState(CODEC, graph, link);
  const model = useMemo(() => hotModel(graph, state), [graph, state]);
  const dispatch = useCallback(
    (event: HotEvent) => update((current) => hotState(graph, current, event)),
    [graph, update],
  );
  return { state, model, dispatch };
}
