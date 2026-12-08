import { EXPORT_LABELS, EXPORT_MIME } from '#src/features/app/configs/AppConfig.ts';
import type {
  ExportAction,
  ExportDelivery,
  ExportDocument,
  ExportNaming,
  ExportRequest,
  ExportStatus,
} from '#src/features/app/AppTypes.ts';
import { exportFileName } from '#src/features/app/lib/exportFileName.ts';
import { pngSize } from '#src/features/app/lib/pngSize.ts';

type Delivery = {
  env: ExportDelivery;
  document: ExportDocument;
  naming: ExportNaming;
};

const DOWNLOADED: ExportStatus = { kind: 'done', message: EXPORT_LABELS.downloaded };
const COPIED: ExportStatus = { kind: 'done', message: EXPORT_LABELS.copied };

function deliverSvg({ env, document, naming }: Delivery): ExportStatus {
  const blob = new Blob([document.svg], { type: EXPORT_MIME.svg });
  env.downloadBlob(blob, exportFileName(naming, 'svg'));
  return DOWNLOADED;
}

async function deliverPng(delivery: Delivery, action: ExportAction): Promise<ExportStatus> {
  const { env, document, naming } = delivery;
  const size = pngSize(document.frame);
  if (!size.fits) {
    return { kind: 'failed', message: size.message };
  }
  const blob = await env.renderPng(document.svg, size);
  if (action === 'copy') {
    await env.copyPng(blob);
    return COPIED;
  }
  env.downloadBlob(blob, exportFileName(naming, 'png'));
  return DOWNLOADED;
}

export function deliverExport(
  env: ExportDelivery,
  document: ExportDocument,
  naming: ExportNaming,
  request: ExportRequest,
): Promise<ExportStatus> {
  const delivery = { env, document, naming };
  return request.format === 'svg'
    ? Promise.resolve(deliverSvg(delivery))
    : deliverPng(delivery, request.action);
}
