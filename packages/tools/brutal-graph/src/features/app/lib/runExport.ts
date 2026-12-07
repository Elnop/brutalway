import { EXPORT_LABELS, EXPORT_MIME } from '#src/features/app/AppConfig.ts';
import type {
  ExportAction,
  ExportContent,
  ExportDelivery,
  ExportDocument,
  ExportEnvironment,
  ExportRequest,
  ExportStatus,
} from '#src/features/app/AppTypes.ts';
import { buildExport } from '#src/features/app/lib/buildExport.ts';
import { exportFileName } from '#src/features/app/lib/exportFileName.ts';
import { exportSource } from '#src/features/app/lib/exportSource.ts';
import { pngSize } from '#src/features/app/lib/pngSize.ts';

type Delivery = {
  env: ExportDelivery;
  document: ExportDocument;
  content: ExportContent;
};

const FAILED: ExportStatus = { kind: 'failed', message: EXPORT_LABELS.failed };
const DOWNLOADED: ExportStatus = { kind: 'done', message: EXPORT_LABELS.downloaded };
const COPIED: ExportStatus = { kind: 'done', message: EXPORT_LABELS.copied };

function deliverSvg({ env, document, content }: Delivery): ExportStatus {
  const blob = new Blob([document.svg], { type: EXPORT_MIME.svg });
  env.downloadBlob(blob, exportFileName(content.naming, 'svg'));
  return DOWNLOADED;
}

async function deliverPng(delivery: Delivery, action: ExportAction): Promise<ExportStatus> {
  const { env, document, content } = delivery;
  const size = pngSize(document.frame);
  if (!size.fits) {
    return { kind: 'failed', message: size.message };
  }
  const blob = await env.renderPng(document.svg, size);
  if (action === 'copy') {
    await env.copyPng(blob);
    return COPIED;
  }
  env.downloadBlob(blob, exportFileName(content.naming, 'png'));
  return DOWNLOADED;
}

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
  const delivery = { env: env.delivery, document, content };
  return request.format === 'svg' ? deliverSvg(delivery) : deliverPng(delivery, request.action);
}
