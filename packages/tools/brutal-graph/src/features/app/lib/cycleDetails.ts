import type { DetailsSection, LayerContext } from '#src/features/app/AppTypes.ts';
import { cycleGroups } from '#src/features/app/lib/cycleGroups.ts';

const SECTION_LABEL = 'Cycle';

export function cycleDetails(context: LayerContext): DetailsSection[] {
  const { selected } = context.state;
  if (selected?.startsWith('f:') !== true) {
    return [];
  }
  const { groups, groupOf } = cycleGroups(context.graph);
  const group = groups[groupOf.get(Number(selected.slice(2))) ?? -1] ?? [];
  return [
    {
      label: SECTION_LABEL,
      items: group.map((file) => ({
        label: context.graph.files[file]?.path ?? '',
        key: null,
        file,
      })),
    },
  ];
}
