import type { HotChoice, HotSides, HotState, FindingCodec } from '#src/features/app/AppTypes.ts';
import { strayEntries } from '#src/features/app/lib/fragmentValue.ts';
import { hotNeighbourhood } from '#src/features/app/lib/hotNeighbourhood.ts';
import { hotRows } from '#src/features/app/lib/hotRows.ts';
import { parseSelected } from '#src/features/app/lib/parsePathChoice.ts';
import { parseSides } from '#src/features/app/lib/parseHotGroups.ts';
import { parseHotCentre } from '#src/features/app/lib/parseHotCentre.ts';
import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const OWN_KEYS = new Set(['f', 'measure', 'by', 'imp', 'sel', 'tests']);

function stateOf(choice: HotChoice, sides: HotSides, selected: number | null): HotState {
  const { file, measure, showTests } = choice;
  return { file, measure, by: sides.by, imp: sides.imp, selected, showTests };
}

function parseHot(record: FragmentRecord, graph: Graph): { state: HotState; ignored: string[] } {
  const choice = parseHotCentre(record, graph);
  const neighbourhood = hotNeighbourhood(graph, choice.centre, !choice.showTests);
  const selected = parseSelected(record, graph, neighbourhood);
  const sides = parseSides(record, graph);
  return {
    state: stateOf(choice, sides, selected.patch),
    ignored: [
      ...choice.ignored,
      ...sides.ignored,
      ...selected.ignored,
      ...strayEntries(record, OWN_KEYS),
    ],
  };
}

function serializeHot(state: HotState, graph: Graph): FragmentRecord {
  const top = hotRows(graph, !state.showTests, state.measure)[0]?.file;
  const filePath = state.file === top ? undefined : graph.files[state.file ?? -1]?.path;
  const selectedPath = graph.files[state.selected ?? -1]?.path;
  return {
    ...(filePath === undefined ? {} : { f: [filePath] }),
    ...(state.measure === 'in' ? {} : { measure: [state.measure] }),
    ...(state.by.length === 0 ? {} : { by: state.by }),
    ...(state.imp.length === 0 ? {} : { imp: state.imp }),
    ...(selectedPath === undefined ? {} : { sel: [selectedPath] }),
    ...(state.showTests ? { tests: ['1'] } : {}),
  };
}

function hotFinding(state: HotState, graph: Graph): string {
  const centre = state.file ?? hotRows(graph, !state.showTests, state.measure)[0]?.file;
  return graph.files[centre ?? -1]?.path ?? '';
}

export function hotCodec(): FindingCodec<HotState> {
  return { parse: parseHot, serialize: serializeHot, finding: hotFinding };
}
