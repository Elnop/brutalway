import type { ReactElement } from 'react';
import { CHANGES_TEXTS } from '#src/features/app/configs/AppConfig.ts';
import type { ChangesBarModel } from '#src/features/app/components/ComponentTypes.ts';
import { CommitNav } from '#src/features/app/components/presenters/CommitNav.tsx';

type ChangesBarProps = { bar: ChangesBarModel };

export function ChangesBar({ bar }: ChangesBarProps): ReactElement {
  return (
    <section className="bg-changes-bar" aria-label={CHANGES_TEXTS.region}>
      <span className="bg-changes-title bg-mono">{bar.title}</span>
      {bar.commits.length > 0 && <CommitNav bar={bar} />}
      {bar.truncated && <p className="bg-changes-truncated">{CHANGES_TEXTS.truncated}</p>}
    </section>
  );
}
