import type { HotBinding } from '#src/features/app/AppTypes.ts';
import type {
  ExportBinding,
  HotContainerProps,
} from '#src/features/app/components/ComponentTypes.ts';
import { useDrawingExport } from '#src/features/app/hooks/useDrawingExport.ts';
import { hotExport } from '#src/features/app/lib/hotExport.ts';
import { projectName } from '#src/features/app/lib/projectName.ts';

export function useHotExport(app: HotContainerProps, binding: HotBinding): ExportBinding {
  const project = projectName(app.title, app.graph);
  const { state, model } = binding;
  return useDrawingExport(hotExport({ graph: app.graph, project, state, model }));
}
