import type { ComponentProps, ReactElement } from 'react';
import type { ChangesBarModel } from '#src/features/app/components/ComponentTypes.ts';
import { ChangesBar } from '#src/features/app/components/presenters/ChangesBar.tsx';
import { ChangesFrame } from '#src/features/app/components/presenters/ChangesFrame.tsx';
import { ChangesMessage } from '#src/features/app/components/presenters/ChangesMessage.tsx';

type ChangesNoticeProps = ComponentProps<typeof ChangesMessage> & {
  onHome: () => void;
  bar: ChangesBarModel;
};

export function ChangesNotice({ onHome, bar, ...message }: ChangesNoticeProps): ReactElement {
  return (
    <ChangesFrame onHome={onHome}>
      <ChangesBar bar={bar} />
      <ChangesMessage {...message} />
    </ChangesFrame>
  );
}
