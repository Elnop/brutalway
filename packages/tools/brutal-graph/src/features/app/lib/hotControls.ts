import type { HotMeasure, LayerContext, LayerControl } from '#src/features/app/AppTypes.ts';
import { hotMeasureAction, hotMeasureOf } from '#src/features/app/lib/hotMeasure.ts';

type MeasureChoice = { measure: HotMeasure; label: string; hint: string };

const GROUP_LABEL = 'Mesure';

const CHOICES: MeasureChoice[] = [
  {
    measure: 'in',
    label: 'Importé par',
    hint: 'Nombre de fichiers qui importent chaque fichier (fan-in)',
  },
  {
    measure: 'out',
    label: 'Importe',
    hint: 'Nombre de fichiers que chaque fichier importe (fan-out)',
  },
  { measure: 'both', label: 'Les deux', hint: 'Somme du fan-in et du fan-out' },
];

export function hotControls(context: LayerContext): LayerControl[] {
  const current = hotMeasureOf(context.layerState);
  return CHOICES.map((choice) => ({
    id: `hot.measure.${choice.measure}`,
    label: choice.label,
    hint: choice.hint,
    checked: choice.measure === current,
    action: hotMeasureAction(choice.measure),
    type: 'radio',
    group: GROUP_LABEL,
  }));
}
