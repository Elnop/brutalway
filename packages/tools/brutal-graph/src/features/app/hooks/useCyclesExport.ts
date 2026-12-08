import type { CyclesModel } from '#src/features/app/AppTypes.ts';
import type {
  CyclesContainerProps,
  ExportBinding,
} from '#src/features/app/components/ComponentTypes.ts';
import { useDrawingExport } from '#src/features/app/hooks/useDrawingExport.ts';
import { cyclesExport } from '#src/features/app/lib/cyclesExport.ts';
import { projectName } from '#src/features/app/lib/projectName.ts';

export function useCyclesExport(app: CyclesContainerProps, model: CyclesModel): ExportBinding {
  return useDrawingExport(cyclesExport(app.graph, projectName(app.title, app.graph), model));
}
