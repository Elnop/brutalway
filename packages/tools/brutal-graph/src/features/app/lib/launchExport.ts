import { EXPORT_LABELS } from '#src/features/app/AppConfig.ts';
import type { ExportJob, ExportRequest, ExportStatus } from '#src/features/app/AppTypes.ts';
import { runExport } from '#src/features/app/lib/runExport.ts';

const BUSY: ExportStatus = { kind: 'busy', message: '' };
const FAILED: ExportStatus = { kind: 'failed', message: EXPORT_LABELS.failed };

export function launchExport<E>(job: ExportJob<E>, request: ExportRequest): void {
  job.dispatch({ type: 'status', status: BUSY });
  const done =
    job.root === null
      ? Promise.resolve(FAILED)
      : runExport(job.env, job.root, job.content, request);
  done.then(
    (status) => job.dispatch({ type: 'status', status }),
    () => job.dispatch({ type: 'status', status: FAILED }),
  );
}
