import type { HotMeasure, HotValues, LayerContext, Structure } from '#src/features/app/AppTypes.ts';
import { hotCouplings } from '#src/features/app/lib/hotCouplings.ts';
import { hotFileValues } from '#src/features/app/lib/hotFileValues.ts';
import { hotFolders } from '#src/features/app/lib/hotFolders.ts';
import { hotMeasureOf } from '#src/features/app/lib/hotMeasure.ts';
import { hotNodeValues } from '#src/features/app/lib/hotNodeValues.ts';
import { hotRanking } from '#src/features/app/lib/hotRanking.ts';

const computed = new WeakMap<Structure, Map<HotMeasure, HotValues>>();

function computeValues(
  context: LayerContext,
  structure: Structure,
  measure: HotMeasure,
): HotValues {
  const { graph } = context;
  const fileValues = hotFileValues(graph, context.state.hideTests, measure);
  const nodes = hotNodeValues(structure, fileValues, measure);
  const folderKeys = hotFolders(structure);
  const couplings = hotCouplings(graph, structure, folderKeys);
  return {
    max: [...nodes.values()].reduce((max, value) => Math.max(max, value), 0),
    nodes,
    folderKeys,
    couplingMax: [...couplings.values()].reduce((max, entry) => Math.max(max, entry.value), 0),
    couplings,
    ranking: hotRanking(graph, fileValues, structure, nodes),
  };
}

export function hotValues(context: LayerContext): HotValues {
  const structure = context.shown();
  const measure = hotMeasureOf(context.layerState);
  const perMeasure = computed.get(structure) ?? new Map<HotMeasure, HotValues>();
  computed.set(structure, perMeasure);
  const known = perMeasure.get(measure);
  if (known !== undefined) {
    return known;
  }
  const fresh = computeValues(context, structure, measure);
  perMeasure.set(measure, fresh);
  return fresh;
}
