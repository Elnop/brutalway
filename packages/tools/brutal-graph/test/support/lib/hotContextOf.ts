import type { LayerContext, ViewState } from '#src/features/app/AppTypes.ts';
import { hotGraph } from '#test/support/lib/hotGraph.ts';
import { layerContextOf } from '#test/support/lib/layerContextOf.ts';

export function hotContextOf(changes: Partial<ViewState> = {}, view = 'simple'): LayerContext {
  return layerContextOf(hotGraph(), { hideTests: false, ...changes }, () => undefined, view);
}
