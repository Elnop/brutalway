import type { LayerHost, LayerPickerModel } from '#src/features/app/AppTypes.ts';
import { layerControls } from '#src/features/app/lib/layerControls.ts';

const PICKER_LABEL = 'Calque';
const NO_LAYER_LABEL = 'Aucun';
const NO_LAYER_HINT = 'Affichage par défaut, sans calque';

export function layerChoices({ scope, active }: LayerHost): LayerPickerModel | null {
  const offered = scope.layers.filter((layer) => layer.views.includes(scope.view));
  if (offered.length === 0) {
    return null;
  }
  return {
    label: PICKER_LABEL,
    choices: [
      { id: null, label: NO_LAYER_LABEL, hint: NO_LAYER_HINT, checked: active === null },
      ...offered.map((layer) => ({
        id: layer.id,
        label: layer.name,
        hint: layer.description,
        checked: active?.layer.id === layer.id,
      })),
    ],
    controls: layerControls(active),
  };
}
