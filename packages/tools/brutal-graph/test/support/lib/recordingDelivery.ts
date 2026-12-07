import type { ExportDelivery } from '#src/features/app/AppTypes.ts';

type DeliveryCalls = {
  downloads: Array<{ name: string; type: string }>;
  renders: Array<{ width: number; height: number }>;
  copies: number;
};

export function recordingDelivery(): { delivery: ExportDelivery; calls: DeliveryCalls } {
  const calls: DeliveryCalls = { downloads: [], renders: [], copies: 0 };
  const delivery: ExportDelivery = {
    downloadBlob: (blob, name) => {
      calls.downloads.push({ name, type: blob.type });
    },
    renderPng: (_svg, size) => {
      calls.renders.push({ width: size.width, height: size.height });
      return Promise.resolve(new Blob(['png'], { type: 'image/png' }));
    },
    copyPng: () => {
      calls.copies += 1;
      return Promise.resolve();
    },
  };
  return { delivery, calls };
}
