import {
  BUILD_EXTENSION,
  BUILD_FOLDER,
  SOURCE_FOLDER,
} from '#src/features/analysis/configs/ResolutionConfig.ts';
import { normalizePath } from '#src/features/analysis/lib/normalizePath.ts';

export function sourceOfBuild(target: string): string | null {
  const path = normalizePath('', target);
  if (path === null) {
    return null;
  }
  const [first, ...rest] = path.split('/');
  if (first !== BUILD_FOLDER || rest.length === 0) {
    return path;
  }
  return [SOURCE_FOLDER, ...rest].join('/').replace(BUILD_EXTENSION, '');
}
