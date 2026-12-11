import type { Failure } from '@/features/landing/features/errors/ErrorShowcaseTypes.ts';
import { useTabKeys } from '@/features/landing/features/errors/useTabKeys.ts';

type ErrorTabsProps = {
  errors: Failure[];
  selectedId: string;
  onSelect: (id: string) => void;
};

type ErrorTabProps = {
  error: Failure;
  isSelected: boolean;
  onSelect: (id: string) => void;
};

function ErrorTab({ error, isSelected, onSelect }: ErrorTabProps) {
  return (
    <button
      type="button"
      role="tab"
      id={`error-tab-${error.id}`}
      aria-selected={isSelected}
      aria-controls="error-panel"
      tabIndex={isSelected ? 0 : -1}
      className="error-showcase-tab"
      onClick={() => onSelect(error.id)}
    >
      {error.label}
    </button>
  );
}

export function ErrorTabs({ errors, selectedId, onSelect }: ErrorTabsProps) {
  const handleKeyDown = useTabKeys(
    errors.map((error) => error.id),
    selectedId,
    onSelect,
  );

  return (
    <div
      className="error-showcase-tabs"
      role="tablist"
      aria-label="Checkers"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
    >
      {errors.map((error) => (
        <ErrorTab
          key={error.id}
          error={error}
          isSelected={error.id === selectedId}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
