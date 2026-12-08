import { EXPORT_DEFAULT_FILE } from '#src/features/app/configs/AppConfig.ts';
import type { ExportNaming } from '#src/features/app/AppTypes.ts';

function sanitized(text: string): string {
  return text
    .normalize('NFKD')
    .replaceAll(/\p{M}+/gu, '')
    .replaceAll(/[^A-Za-z0-9._-]+/gu, '-')
    .replaceAll(/^-+|-+$/gu, '');
}

export function exportFileName(naming: ExportNaming, extension: string): string {
  const context = sanitized(naming.context ?? '');
  const parts = [sanitized(naming.project) || EXPORT_DEFAULT_FILE, sanitized(naming.view), context];
  const folder = sanitized(naming.cwd);
  const named = folder === '' ? parts : [...parts, folder];
  return `${named.filter((part) => part !== '').join('-')}.${extension}`;
}
