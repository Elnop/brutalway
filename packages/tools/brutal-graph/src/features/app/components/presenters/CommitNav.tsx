import type { ReactElement } from 'react';
import { CHANGES_TEXTS } from '#src/features/app/configs/AppConfig.ts';
import type { ChangesBarModel } from '#src/features/app/components/ComponentTypes.ts';
import { CommitPicker } from '#src/features/app/components/presenters/CommitPicker.tsx';

type CommitNavProps = { bar: ChangesBarModel };

export function CommitNav({ bar }: CommitNavProps): ReactElement {
  const { navigation } = bar;
  return (
    <div className="bg-changes-nav">
      <button
        type="button"
        className="bg-changes-button"
        disabled={navigation.previous === null}
        onClick={() => bar.onGo(navigation.previous)}
      >
        {CHANGES_TEXTS.previous}
      </button>
      <button
        type="button"
        className="bg-changes-button"
        disabled={navigation.next === null}
        onClick={() => bar.onGo(navigation.next)}
      >
        {CHANGES_TEXTS.next}
      </button>
      <CommitPicker commits={bar.commits} current={bar.current} onPick={bar.onGo} />
    </div>
  );
}
