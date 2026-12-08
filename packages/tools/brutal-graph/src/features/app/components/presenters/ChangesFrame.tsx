import type { ReactElement, ReactNode } from 'react';
import { CHANGES_TEXTS } from '#src/features/app/configs/AppConfig.ts';

type ChangesFrameProps = { onHome: () => void; children: ReactNode };

export function ChangesFrame({ onHome, children }: ChangesFrameProps): ReactElement {
  return (
    <div className="bg-app">
      <header className="bg-changes-head">
        <button type="button" className="bg-home" title={CHANGES_TEXTS.homeHint} onClick={onHome}>
          {CHANGES_TEXTS.home}
        </button>
      </header>
      {children}
    </div>
  );
}
