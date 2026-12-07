import type { DetailsSection, LayerContext } from '#src/features/app/AppTypes.ts';
import { hotValues } from '#src/features/app/lib/hotValues.ts';

const SECTION_LABEL = 'Top fichiers';

export function hotDetails(context: LayerContext): DetailsSection[] {
  const { ranking } = hotValues(context);
  return ranking.length === 0
    ? []
    : [{ label: SECTION_LABEL, items: ranking.map((entry) => entry.item) }];
}
