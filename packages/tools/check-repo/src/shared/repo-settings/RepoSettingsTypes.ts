export type IgnoredDependency = { path: string; dependency?: string };

export type RepoSettings = {
  dependencyTypes: string[];
  allowedSubfolders: Record<string, string[]>;
  ignore: IgnoredDependency[];
};
