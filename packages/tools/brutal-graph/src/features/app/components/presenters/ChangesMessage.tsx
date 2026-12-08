import type { ReactElement } from 'react';

type ChangesMessageProps = { text: string; action?: { label: string; onClick: () => void } };

export function ChangesMessage({ text, action }: ChangesMessageProps): ReactElement {
  return (
    <p role="status" className="bg-changes-message">
      {text}
      {action !== undefined && (
        <button type="button" className="bg-changes-action" onClick={action.onClick}>
          {action.label}
        </button>
      )}
    </p>
  );
}
