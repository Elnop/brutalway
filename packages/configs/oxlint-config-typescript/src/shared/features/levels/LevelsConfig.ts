import type { Level, Limits } from '#src/shared/features/levels/LevelsTypes.ts';

export const LEVEL_NAMES: Level[] = ['permissive', 'rigorous', 'brutal'];

export const DEFAULT_LEVEL: Level = 'brutal';

export const DEFAULT_TAB_WIDTH = 2;

export const LEVELS: Record<Level, Limits> = {
  permissive: {},
  rigorous: {
    functionLines: 50,
    fileLines: 300,
    depth: 4,
    nestedCallbacks: 3,
    cognitiveComplexity: 15,
    params: 4,
    lineWidth: 120,
  },
  brutal: {
    functionLines: 25,
    functionsPerFile: 5,
    variablesPerFunction: 5,
    depth: 3,
    nestedCallbacks: 3,
    cognitiveComplexity: 15,
    params: 4,
    lineWidth: 100,
  },
};
