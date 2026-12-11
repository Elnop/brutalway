import type { Failure } from '@/features/landing/features/errors/ErrorShowcaseTypes.ts';

type ErrorTabsProps = {
  errors: Failure[];
  selectedId: string;
  onSelect: (id: string) => void;
};

export function ErrorTabs({ errors, selectedId, onSelect }: ErrorTabsProps) {
  return (
    <div className="error-showcase-tabs" role="tablist" aria-label="Checkers">
      {errors.map((error) => (
        <button
          key={error.id}
          type="button"
          role="tab"
          id={`error-tab-${error.id}`}
          aria-selected={error.id === selectedId}
          aria-controls="error-panel"
          className="error-showcase-tab"
          onClick={() => onSelect(error.id)}
        >
          {error.id}
        </button>
      ))}
    </div>
  );
}
