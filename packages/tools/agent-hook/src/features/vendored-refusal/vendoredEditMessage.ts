import { basename, extname, relative } from 'node:path';
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';
import { vendoredFolder } from '#src/shared/features/vendored/vendoredFolder.ts';

export function vendoredEditMessage(
  root: string,
  file: string,
  vendored: string[],
): string | undefined {
  const fromRoot = relative(root, file);
  const folder = vendoredFolder(fromRoot, vendored);
  if (folder === undefined) return undefined;
  const name = basename(fromRoot, extname(fromRoot));
  const key = fromRoot.startsWith(`${folder}/shadcn/`) ? 'vendored.shadcn' : 'vendored.generic';
  return fillMessage(key, { file: fromRoot, folder, name });
}
