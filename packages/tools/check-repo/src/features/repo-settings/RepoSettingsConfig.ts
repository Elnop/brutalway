import type { RepoSettings } from '#src/shared/repo-settings/RepoSettingsTypes.ts';

export const DEFAULT_REPO_SETTINGS: RepoSettings = {
  dependencyTypes: ['dependencies', 'devDependencies'],
  allowedSubfolders: {},
  ignore: [],
};
