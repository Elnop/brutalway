import type { ReactElement } from 'react';

type FindingNavProps = {
  position: string;
  previousLabel: string;
  nextLabel: string;
  onStep: (by: 1 | -1) => void;
};

export function FindingNav({
  position,
  previousLabel,
  nextLabel,
  onStep,
}: FindingNavProps): ReactElement {
  return (
    <div role="group" aria-label={`${previousLabel} / ${nextLabel}`} className="bg-find-nav">
      <button type="button" aria-label={previousLabel} onClick={() => onStep(-1)}>
        ◀
      </button>
      <span className="bg-mono bg-find-nav-position">{position}</span>
      <button type="button" aria-label={nextLabel} onClick={() => onStep(1)}>
        ▶
      </button>
    </div>
  );
}
