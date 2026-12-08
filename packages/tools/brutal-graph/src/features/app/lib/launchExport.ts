import { EXPORT_LABELS } from '#src/features/app/configs/AppConfig.ts';
import type { ExportJob, ExportRequest, ExportStatus } from '#src/features/app/AppTypes.ts';
import { runDrawingExport } from '#src/features/app/lib/runDrawingExport.ts';
import { runExport } from '#src/features/app/lib/runExport.ts';

const BUSY: ExportStatus = { kind: 'busy', message: '' };
const FAILED: ExportStatus = { kind: 'failed', message: EXPORT_LABELS.failed };

function runOf<E>(job: ExportJob<E>, request: ExportRequest): Promise<ExportStatus> {
  const { root, content, env } = job;
  if (root === null) {
    return Promise.resolve(FAILED);
  }
  return 'model' in content
    ? runExport(env, root, content, request)
    : runDrawingExport(env, root, content, request);
}

export function launchExport<E>(job: ExportJob<E>, request: ExportRequest): void {
  job.dispatch({ type: 'status', status: BUSY });
  runOf(job, request).then(
    (status) => job.dispatch({ type: 'status', status }),
    () => job.dispatch({ type: 'status', status: FAILED }),
  );
}
