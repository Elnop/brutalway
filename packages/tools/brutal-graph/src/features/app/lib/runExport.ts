import { EXPORT_LABELS } from '#src/features/app/configs/AppConfig.ts';
import type {
  ExportContent,
  ExportEnvironment,
  ExportRequest,
  ExportStatus,
} from '#src/features/app/AppTypes.ts';
import { buildExport } from '#src/features/app/lib/buildExport.ts';
import { deliverExport } from '#src/features/app/lib/deliverExport.ts';
import { exportSource } from '#src/features/app/lib/exportSource.ts';

const FAILED: ExportStatus = { kind: 'failed', message: EXPORT_LABELS.failed };

export async function runExport<E>(
  env: ExportEnvironment<E>,
  root: E,
  content: ExportContent,
  request: ExportRequest,
): Promise<ExportStatus> {
  const source = exportSource(env.dom, root, content);
  if (source === null) {
    return FAILED;
  }
  const document = buildExport(env.dom, {
    source,
    framing: request.framing,
    crumbs: content.crumbs,
    ...(content.context === undefined ? {} : { context: content.context }),
  });
  return deliverExport(env.delivery, document, content.naming, request);
}
