import type { ReactElement, ReactNode } from 'react';

type FocusFrameProps = {
  header: ReactNode;
  list: ReactNode;
  select: ReactNode;
  drawing: ReactNode;
  foot: { legend: ReactNode; actions: ReactNode };
  details: ReactNode | null;
};

export function FocusFrame(frame: FocusFrameProps): ReactElement {
  return (
    <div className="bg-app">
      {frame.header}
      <div className="bg-body bg-find">
        {frame.list}
        <main className="bg-find-centre">
          {frame.select}
          {frame.drawing}
          <div className="bg-find-foot">
            {frame.foot.actions}
            {frame.foot.legend}
          </div>
        </main>
        {frame.details}
      </div>
    </div>
  );
}
