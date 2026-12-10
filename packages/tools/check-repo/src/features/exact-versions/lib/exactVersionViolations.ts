import { IGNORED_FOLDER } from '#src/features/exact-versions/ExactVersionsConfig.ts';
import { offendingDependencies } from '#src/features/exact-versions/lib/offendingDependencies.ts';
import { parseManifest } from '#src/features/exact-versions/lib/parseManifest.ts';
import type { RepoSettings } from '#src/shared/features/repo-settings/RepoSettingsTypes.ts';
import type { Violation } from '#src/shared/features/violations/ViolationTypes.ts';

type Manifest = { path: string; content: string };

function isInsideIgnoredFolder(path: string): boolean {
  return path.split('/').includes(IGNORED_FOLDER);
}

function offenderLines(path: string, offenders: [string, unknown][]): string[] {
  return offenders.map(
    ([name, range]) =>
      `${path} pins ${name} to "${String(range)}": use an exact version like 1.2.3`,
  );
}

function manifestViolations(manifest: Manifest, settings: RepoSettings): Violation[] {
  const parsed = parseManifest(manifest.content);
  if (parsed === undefined) {
    return [
      {
        rule: 'invalid-manifest',
        path: manifest.path,
        message: `${manifest.path} is not valid JSON`,
      },
    ];
  }
  const offenders = offendingDependencies(parsed, manifest.path, settings);
  if (offenders.length === 0) return [];
  return [
    {
      rule: 'exact-version',
      path: manifest.path,
      count: offenders.length,
      message: offenderLines(manifest.path, offenders).join('\n'),
    },
  ];
}

export function exactVersionViolations(manifests: Manifest[], settings: RepoSettings): Violation[] {
  return manifests
    .filter((manifest) => !isInsideIgnoredFolder(manifest.path))
    .flatMap((manifest) => manifestViolations(manifest, settings));
}
