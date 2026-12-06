import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  clampBudget,
  parseBudgetInput,
  parseStoredBudget,
  serializeBudget,
  steppedBudget,
} from '#src/features/app/lib/budgetSetting.ts';

describe('budgetSetting', () => {
  it('clamps to 1..500 and rounds', () => {
    assert.equal(clampBudget(0), 1);
    assert.equal(clampBudget(-20), 1);
    assert.equal(clampBudget(501), 500);
    assert.equal(clampBudget(12.6), 13);
    assert.equal(clampBudget(60), 60);
  });

  it('steps by 10 inside the bounds', () => {
    assert.equal(steppedBudget(60, 1), 70);
    assert.equal(steppedBudget(60, -1), 50);
    assert.equal(steppedBudget(5, -1), 1);
    assert.equal(steppedBudget(495, 1), 500);
  });

  it('parses typed text into a clamped number or null', () => {
    assert.equal(parseBudgetInput('80'), 80);
    assert.equal(parseBudgetInput(' 80 '), 80);
    assert.equal(parseBudgetInput('9999'), 500);
    assert.equal(parseBudgetInput('0'), 1);
    assert.equal(parseBudgetInput(''), null);
    assert.equal(parseBudgetInput('abc'), null);
    assert.equal(parseBudgetInput('12abc'), null);
    assert.equal(parseBudgetInput('-5'), null);
    assert.equal(parseBudgetInput('1.5'), null);
  });

  it('serializes auto and numbers', () => {
    assert.equal(serializeBudget(null), 'auto');
    assert.equal(serializeBudget(80), '80');
  });

  it('reads back stored values and falls back to auto on bad ones', () => {
    assert.equal(parseStoredBudget('auto'), null);
    assert.equal(parseStoredBudget('80'), 80);
    assert.equal(parseStoredBudget(null), null);
    assert.equal(parseStoredBudget(''), null);
    assert.equal(parseStoredBudget('abc'), null);
    assert.equal(parseStoredBudget('0'), null);
    assert.equal(parseStoredBudget('501'), null);
    assert.equal(parseStoredBudget('12.5'), null);
    assert.equal(parseStoredBudget('{"a":1}'), null);
  });
});
