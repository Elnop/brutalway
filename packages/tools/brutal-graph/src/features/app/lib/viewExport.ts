import type {
  AppChrome,
  AppInput,
  ExportContent,
  SceneView,
  ViewState,
} from '#src/features/app/AppTypes.ts';

type ExportedView = { scene: SceneView; chrome: AppChrome; state: ViewState };

function contextOf(input: AppInput): { context?: string } {
  return input.exportContext === undefined ? {} : { context: input.exportContext };
}

export function viewExport(input: AppInput, view: ExportedView): ExportContent {
  return {
    model: view.scene.model,
    legend: view.chrome.legend,
    crumbs: view.chrome.trail.crumbs,
    naming: {
      project: input.title,
      view: input.scope.view,
      cwd: view.state.cwd,
      ...contextOf(input),
    },
    ...contextOf(input),
  };
}
