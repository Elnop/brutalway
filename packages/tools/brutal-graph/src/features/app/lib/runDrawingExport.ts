import { EXPORT_LABELS } from '#src/features/app/configs/AppConfig.ts';
import type {
  DrawingContent,
  ExportEnvironment,
  ExportRequest,
  ExportStatus,
} from '#src/features/app/AppTypes.ts';
import { deliverExport } from '#src/features/app/lib/deliverExport.ts';
import { drawingExport } from '#src/features/app/lib/drawingExport.ts';

const FAILED: ExportStatus = { kind: 'failed', message: EXPORT_LABELS.failed };

export async function runDrawingExport<E>(
  env: ExportEnvironment<E>,
  root: E,
  content: DrawingContent,
  request: ExportRequest,
): Promise<ExportStatus> {
  const document = drawingExport(env.dom, root, content);
  if (document === null) {
    return FAILED;
  }
  return deliverExport(env.delivery, document, content.naming, request);
}
