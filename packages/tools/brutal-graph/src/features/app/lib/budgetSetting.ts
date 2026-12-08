import {
  BUDGET_CEILING,
  BUDGET_FLOOR,
  BUDGET_STEP,
  DEFAULT_BUDGET,
} from '#src/features/app/configs/AppConfig.ts';

const WHOLE_NUMBER = /^\d+$/u;

export function clampBudget(value: number): number {
  return Math.min(BUDGET_CEILING, Math.max(BUDGET_FLOOR, Math.round(value)));
}

export function steppedBudget(value: number, direction: 1 | -1): number {
  return clampBudget(value + direction * BUDGET_STEP);
}

export function parseBudgetInput(text: string): number | null {
  const trimmed = text.trim();
  return WHOLE_NUMBER.test(trimmed) ? clampBudget(Number(trimmed)) : null;
}

export function serializeBudget(budget: number | null): string {
  return budget === null ? 'auto' : String(budget);
}

export function parseStoredBudget(raw: string | null): number | null {
  if (raw === 'auto') {
    return null;
  }
  if (raw === null || !WHOLE_NUMBER.test(raw)) {
    return DEFAULT_BUDGET;
  }
  const value = Number(raw);
  return value >= BUDGET_FLOOR && value <= BUDGET_CEILING ? value : DEFAULT_BUDGET;
}
