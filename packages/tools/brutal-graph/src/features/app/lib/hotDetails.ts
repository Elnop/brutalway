import type { DetailsSection, LayerContext, ListLink } from '#src/features/app/AppTypes.ts';
import { hotMeasureOf } from '#src/features/app/lib/hotMeasure.ts';
import { hotValues } from '#src/features/app/lib/hotValues.ts';
import { hotViewLink, isSimpleView } from '#src/features/app/lib/viewLinks.ts';

const SECTION_LABEL = 'Top fichiers';
const LINK_LABEL = 'Ouvrir la vue Points chauds';

function viewLink(context: LayerContext): ListLink {
  const measure = hotMeasureOf(context.layerState);
  return { label: LINK_LABEL, href: hotViewLink(measure, context.state.hideTests) };
}

export function hotDetails(context: LayerContext): DetailsSection[] {
  const { ranking } = hotValues(context);
  if (ranking.length === 0) {
    return [];
  }
  const link = isSimpleView(context) ? { link: viewLink(context) } : {};
  return [{ label: SECTION_LABEL, items: ranking.map((entry) => entry.item), ...link }];
}
