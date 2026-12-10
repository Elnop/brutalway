import {
  DOUBLE_FILE,
  MOCKS_FOLDER,
  PACKAGE_MOCKS_FOLDER,
  SCOPE,
} from '#src/features/test-mirror/TestMirrorConfig.ts';
import { pathIn } from '#src/features/test-mirror/lib/pathIn.ts';
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';
import type { Violation } from '#src/shared/features/violations/ViolationTypes.ts';

function packageNameOf(parts: readonly string[]): string | undefined {
  const [first, second, ...deeper] = parts;
  if (first === undefined || deeper.length > 0) return undefined;
  if (first.startsWith(SCOPE)) return second === undefined ? first : `${first}/${second}`;
  return second === undefined ? first : undefined;
}

function scopeFileViolation(path: string, scope: string): Violation {
  const folder = pathIn(MOCKS_FOLDER, PACKAGE_MOCKS_FOLDER);
  const message = fillMessage('testMirror.scopeWrittenAsFile', { path, folder, scope });
  return { rule: 'orphan-package-mock', path, message };
}

export function packageMockViolation(
  parts: readonly string[],
  packageNames: readonly string[],
): Violation[] {
  const path = pathIn(MOCKS_FOLDER, PACKAGE_MOCKS_FOLDER, ...parts);
  const name = packageNameOf(parts)?.replace(DOUBLE_FILE, '');
  if (name === undefined) {
    const folder = pathIn(MOCKS_FOLDER, PACKAGE_MOCKS_FOLDER);
    const message = fillMessage('testMirror.nestedPackageMock', { path, folder });
    return [{ rule: 'nested-package-mock', path, message }];
  }
  if (name.startsWith(SCOPE) && !name.includes('/')) return [scopeFileViolation(path, name)];
  if (packageNames.includes(name)) return [];
  const message = fillMessage('testMirror.orphanPackageMock', { path, package: name });
  return [{ rule: 'orphan-package-mock', path, message }];
}
