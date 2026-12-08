import { useMemo } from 'react';
import { EXPORT_MIME } from '#src/features/app/configs/AppConfig.ts';
import type { ExportDelivery } from '#src/features/app/AppTypes.ts';
import { canCopyPng } from '#src/features/app/lib/canCopyPng.ts';

const REVOKE_DELAY_MS = 10_000;

type BrowserDelivery = { canCopy: boolean; delivery: ExportDelivery };

function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
}

async function canvasBlob(
  image: HTMLImageElement,
  size: { width: number; height: number },
): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = size.width;
  canvas.height = size.height;
  const context = canvas.getContext('2d');
  if (context === null) {
    throw new Error('Canvas 2d context unavailable');
  }
  context.drawImage(image, 0, 0, size.width, size.height);
  try {
    return await new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => (blob === null ? reject(new Error('PNG encoding failed')) : resolve(blob)),
        EXPORT_MIME.png,
      );
    });
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

async function renderPng(svg: string, size: { width: number; height: number }): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([svg], { type: EXPORT_MIME.svg }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return await canvasBlob(image, size);
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function copyPng(blob: Blob): Promise<void> {
  await navigator.clipboard.write([new ClipboardItem({ [EXPORT_MIME.png]: blob })]);
}

export function useBrowserDelivery(): BrowserDelivery {
  return useMemo(
    () => ({
      canCopy: canCopyPng({
        clipboard: navigator.clipboard,
        clipboardItem: (globalThis as { ClipboardItem?: unknown }).ClipboardItem,
      }),
      delivery: { downloadBlob, renderPng, copyPng },
    }),
    [],
  );
}
