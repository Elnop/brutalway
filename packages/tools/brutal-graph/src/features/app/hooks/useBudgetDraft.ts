import { useState } from 'react';
import type { ChangeEvent, KeyboardEvent } from 'react';
import { parseBudgetInput } from '#src/features/app/lib/budgetSetting.ts';

type BudgetDraft = {
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onBlur: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
};

export function useBudgetDraft(shown: number, onCommit: (value: number) => void): BudgetDraft {
  const [draft, setDraft] = useState<string | null>(null);
  function commit(): void {
    const parsed = draft === null ? null : parseBudgetInput(draft);
    setDraft(null);
    if (parsed !== null && parsed !== shown) {
      onCommit(parsed);
    }
  }
  return {
    value: draft ?? String(shown),
    onChange: (event) => setDraft(event.target.value),
    onBlur: commit,
    onKeyDown: (event) => {
      if (event.key === 'Enter') {
        commit();
      }
    },
  };
}
