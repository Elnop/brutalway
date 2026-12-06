import type { ReactElement } from 'react';
import type { BudgetControl, ViewAction } from '#src/features/app/AppTypes.ts';
import { useBudgetDraft } from '#src/features/app/hooks/useBudgetDraft.ts';
import { steppedBudget } from '#src/features/app/lib/budgetSetting.ts';

type BudgetBarProps = { budget: BudgetControl; onAction: (action: ViewAction) => void };

type BudgetStepProps = { label: string; text: string; onClick: () => void };

type BudgetFieldProps = { value: number; onCommit: (value: number) => void };

type BudgetAutoProps = { auto: boolean; onClick: () => void };

function BudgetStep({ label, text, onClick }: BudgetStepProps): ReactElement {
  return (
    <button
      type="button"
      aria-label={label}
      className="bg-bar-button bg-bar-step"
      onClick={onClick}
    >
      {text}
    </button>
  );
}

function BudgetAuto({ auto, onClick }: BudgetAutoProps): ReactElement {
  return (
    <button
      type="button"
      aria-pressed={auto}
      title="Nombre d’éléments choisi automatiquement"
      className={`bg-bar-button${auto ? ' bg-pressed' : ''}`}
      onClick={onClick}
    >
      Auto
    </button>
  );
}

function BudgetField({ value, onCommit }: BudgetFieldProps): ReactElement {
  const draft = useBudgetDraft(value, onCommit);
  return (
    <input
      type="text"
      inputMode="numeric"
      aria-label="Nombre d’éléments affichés"
      className="bg-mono bg-budget-input"
      {...draft}
    />
  );
}

export function BudgetBar({ budget, onAction }: BudgetBarProps): ReactElement {
  function choose(value: number | null): void {
    onAction({ type: 'budget', value });
  }
  return (
    <div role="group" aria-label="Éléments affichés" className="bg-bar">
      <span className="bg-bar-title">Éléments</span>
      <BudgetAuto auto={budget.auto} onClick={() => choose(null)} />
      <BudgetStep
        label="Moins d’éléments"
        text="−"
        onClick={() => choose(steppedBudget(budget.value, -1))}
      />
      <BudgetField value={budget.value} onCommit={choose} />
      <BudgetStep
        label="Plus d’éléments"
        text="+"
        onClick={() => choose(steppedBudget(budget.value, 1))}
      />
    </div>
  );
}
