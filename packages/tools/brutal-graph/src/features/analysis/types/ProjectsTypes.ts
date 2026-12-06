export type Project = {
  path: string;
  name: string | null;
  tsconfigPath: string | null;
  packageJson: Record<string, unknown> | null;
};
