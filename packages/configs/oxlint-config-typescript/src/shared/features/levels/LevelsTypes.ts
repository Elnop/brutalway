export type Level = 'permissive' | 'rigorous' | 'brutal';

export type Limits = {
  functionLines?: number;
  fileLines?: number;
  functionsPerFile?: number;
  variablesPerFunction?: number;
  depth?: number;
  nestedCallbacks?: number;
  cognitiveComplexity?: number;
  params?: number;
  lineWidth?: number;
};

export type TypescriptOptions = { tabWidth?: number };
