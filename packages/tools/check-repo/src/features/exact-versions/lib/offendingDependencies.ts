import { EXACT_VERSION } from '#src/features/exact-versions/ExactVersionsConfig.ts';
import type { RepoSettings } from '#src/shared/features/repo-settings/RepoSettingsTypes.ts';

function dependencyEntries(
  manifest: Record<string, unknown>,
  dependencyTypes: string[],
): [string, unknown][] {
  return dependencyTypes.flatMap((type) => {
    const section = manifest[type];
    return typeof section === 'object' && section !== null ? Object.entries(section) : [];
  });
}

function isIgnored(manifestPath: string, name: string, settings: RepoSettings): boolean {
  return settings.ignore.some(
    (entry) =>
      entry.path === manifestPath && (entry.dependency === undefined || entry.dependency === name),
  );
}

export function offendingDependencies(
  manifest: Record<string, unknown>,
  manifestPath: string,
  settings: RepoSettings,
): [string, unknown][] {
  return dependencyEntries(manifest, settings.dependencyTypes).filter(
    ([name, range]) =>
      (typeof range !== 'string' || !EXACT_VERSION.test(range)) &&
      !isIgnored(manifestPath, name, settings),
  );
}
