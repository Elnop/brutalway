import { EXPORT_MIME } from '#src/features/app/configs/AppConfig.ts';

type CopyEnvironment = {
  clipboard: { write?: unknown } | undefined;
  clipboardItem: unknown;
};

function supportsPng(clipboardItem: unknown): boolean {
  if (typeof clipboardItem !== 'function') {
    return false;
  }
  if (!('supports' in clipboardItem) || typeof clipboardItem.supports !== 'function') {
    return true;
  }
  return clipboardItem.supports(EXPORT_MIME.png) === true;
}

export function canCopyPng(environment: CopyEnvironment): boolean {
  return (
    typeof environment.clipboard?.write === 'function' && supportsPng(environment.clipboardItem)
  );
}
