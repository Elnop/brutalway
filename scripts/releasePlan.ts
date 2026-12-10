import { releaseManifests } from './releaseManifests.ts';
import type { ReleaseManifest, ReleasePlan } from './ReleaseTypes.ts';
import { unreleased } from './unreleased.ts';

function foldersUnder(manifests: readonly ReleaseManifest[], root: string): string[] {
  return manifests.filter(({ folder }) => folder.startsWith(root)).map(({ folder }) => folder);
}

const SELF_INSTALLED_PACKAGE = 'packages/tools/create-brutal';

export function releasePlan(tags: ReadonlySet<string>): ReleasePlan {
  const manifests = releaseManifests();
  const targets = unreleased(manifests, tags);
  const packages = foldersUnder(targets, 'packages/');
  const templates = foldersUnder(targets, 'templates/');
  const install = [...packages.filter((folder) => folder === SELF_INSTALLED_PACKAGE), ...templates];
  return {
    names: targets.map(({ name, version }) => `${name}@${version}`),
    build: packages,
    install,
    check: [...packages, ...templates],
    publishesPackages: packages.length > 0,
    tagsTemplates: templates.length > 0,
  };
}
