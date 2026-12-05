import { EXACT_VERSION, IGNORED_FOLDER } from '#src/features/exact-versions/ExactVersionsConfig.ts';
import { parseManifest } from '#src/features/exact-versions/lib/parseManifest.ts';
import type { RepoSettings } from '#src/shared/repo-settings/RepoSettingsTypes.ts';
import type { Violation } from '#src/shared/violations/ViolationTypes.ts';

type Manifest = { path: string; content: string };

function dependencyEntries(
  manifest: Record<string, unknown>,
  dependencyTypes: string[],
): [string, unknown][] {
  return dependencyTypes.flatMap((type) => {
    const section = manifest[type];
    return typeof section === 'object' && section !== null ? Object.entries(section) : [];
  });
}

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
  const offenders = dependencyEntries(parsed, settings.dependencyTypes).filter(
    ([, range]) => typeof range !== 'string' || !EXACT_VERSION.test(range),
  );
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
