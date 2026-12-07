import { useMemo } from 'react';
import type {
  AppChrome,
  AppInput,
  SceneView,
  ViewAction,
  ViewState,
} from '#src/features/app/AppTypes.ts';
import { appChrome } from '#src/features/app/lib/appChrome.ts';
import { layerHost } from '#src/features/app/lib/layerHost.ts';
import { sceneView } from '#src/features/app/lib/sceneView.ts';

type SceneChrome = { scene: SceneView; chrome: AppChrome };

export function useSceneChrome(
  input: AppInput,
  state: ViewState,
  dispatch: (action: ViewAction) => void,
): SceneChrome {
  const layers = useMemo(
    () => layerHost(input.scope, input.graph, state, dispatch),
    [input.scope, input.graph, state, dispatch],
  );
  const scene = useMemo(
    () => sceneView(input.graph, state, layers.composed, input.scope.overlay?.ghosts),
    [input.graph, input.scope, state, layers],
  );
  const chrome = useMemo(
    () => appChrome(input.graph, state, scene, { title: input.title, layers }),
    [input.graph, input.title, state, scene, layers],
  );
  return { scene, chrome };
}
