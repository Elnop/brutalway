import type { HotBinding, HotView } from '#src/features/app/AppTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

export function hotView(graph: Graph, binding: HotBinding): HotView {
  const { dispatch } = binding;
  return {
    graph,
    selected: binding.state.selected,
    handlers: {
      onSelect: (file) => dispatch({ type: 'select', file }),
      onOpen: (side, key) => dispatch({ type: 'open', side, key }),
      onClose: (side, key) => dispatch({ type: 'close', side, key }),
    },
  };
}
