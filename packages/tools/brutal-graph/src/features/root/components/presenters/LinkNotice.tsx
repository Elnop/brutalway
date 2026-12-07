import type { ReactElement } from 'react';
import { DISMISS_LABEL } from '#src/features/root/RootConfig.ts';
import type { Notice } from '#src/features/root/RootTypes.ts';

type LinkNoticeProps = { notice: Notice; onDismiss: () => void };

export function LinkNotice({ notice, onDismiss }: LinkNoticeProps): ReactElement {
  return (
    <div role="status" className="bg-notice">
      <div className="bg-notice-body">
        <strong>{notice.title}</strong>
        <ul className="bg-notice-items bg-mono">
          {notice.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <button type="button" className="bg-notice-dismiss" onClick={onDismiss}>
        {DISMISS_LABEL}
      </button>
    </div>
  );
}
