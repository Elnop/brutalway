import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEFAULT_LEVEL, LEVELS, LEVEL_NAMES } from '#src/shared/features/levels/LevelsConfig.ts';
import type { Limits } from '#src/shared/features/levels/LevelsTypes.ts';

const LIMIT_KEYS: (keyof Limits)[] = [
  'functionLines',
  'fileLines',
  'functionsPerFile',
  'variablesPerFunction',
  'depth',
  'nestedCallbacks',
  'cognitiveComplexity',
  'params',
  'lineWidth',
];

function brokenKeys(looser: Limits, stricter: Limits): string[] {
  return LIMIT_KEYS.filter((key) => key !== 'fileLines').filter((key) => {
    const bound = looser[key];
    return bound !== undefined && (stricter[key] ?? Infinity) > bound;
  });
}

describe('LEVELS', () => {
  it('has the exact thresholds of the three levels', () => {
    assert.deepEqual(LEVELS, {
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
    });
  });

  it('lists the levels from the loosest to the strictest, brutal by default', () => {
    assert.deepEqual(LEVEL_NAMES, ['permissive', 'rigorous', 'brutal']);
    assert.equal(DEFAULT_LEVEL, 'brutal');
  });

  it('has no file size limit in brutal: it counts the functions of a file instead', () => {
    assert.equal(LEVELS.brutal.fileLines, undefined);
    assert.equal(LEVELS.brutal.functionsPerFile, 5);
  });

  it('nests: a limit of a level is kept, at most as high, by every stricter level', () => {
    const levels = LEVEL_NAMES.map((name) => LEVELS[name]);
    for (const [index, looser] of levels.entries()) {
      for (const stricter of levels.slice(index + 1)) {
        assert.deepEqual(brokenKeys(looser, stricter), []);
      }
    }
  });
});
