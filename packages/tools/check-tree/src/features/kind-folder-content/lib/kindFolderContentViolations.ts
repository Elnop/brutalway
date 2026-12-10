import { basename, dirname, join } from 'node:path';
import { KIND_FOLDER_CONTENT } from '#src/features/kind-folder-content/KindFolderContentConfig.ts';
import { filesUnder } from '#src/features/kind-folder-content/lib/filesUnder.ts';
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';
import { TEST_FOLDER } from '#src/shared/features/source-names/SourceNamesConfig.ts';
import { platformBase } from '#src/shared/features/source-names/lib/platformBase.ts';
import type { Violation } from '#src/shared/features/violations/ViolationTypes.ts';

function folderMessage(folder: keyof typeof KIND_FOLDER_CONTENT): string {
  const messages = {
    styles: fillMessage('kindFolderContent.styles'),
    types: fillMessage('kindFolderContent.types'),
    configs: fillMessage('kindFolderContent.configs'),
  };
  return messages[folder];
}

function isKindFolder(name: string): name is keyof typeof KIND_FOLDER_CONTENT {
  return Object.hasOwn(KIND_FOLDER_CONTENT, name);
}

function violationOf(path: string, platforms?: readonly string[]): Violation | undefined {
  const folder = dirname(path).split('/').findLast(isKindFolder);
  if (folder === undefined) return undefined;
  const { allow, exclude } = KIND_FOLDER_CONTENT[folder];
  const name = platformBase(basename(path), platforms);
  const belongs =
    allow.some((pattern) => pattern.test(name)) && !exclude.some((pattern) => pattern.test(name));
  if (belongs) return undefined;
  return {
    rule: 'kind-folder-content',
    path,
    message: `${path}: ${folderMessage(folder)}`,
  };
}

export function kindFolderContentViolations(
  sourceRoot: string,
  platforms?: readonly string[],
): Violation[] {
  const base = dirname(sourceRoot);
  return [sourceRoot, join(base, TEST_FOLDER)]
    .flatMap((root) => filesUnder(root, base))
    .flatMap((path) => violationOf(path, platforms) ?? []);
}
