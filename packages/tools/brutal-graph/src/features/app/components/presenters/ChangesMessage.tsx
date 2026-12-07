import type { ReactElement } from 'react';

type ChangesMessageProps = { text: string };

export function ChangesMessage({ text }: ChangesMessageProps): ReactElement {
  return (
    <p role="status" className="bg-changes-message">
      {text}
    </p>
  );
}
