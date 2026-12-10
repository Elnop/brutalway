export type ImportedModule = {
  source: string;
  imports: readonly string[];
  runtimeImports: readonly string[];
};
