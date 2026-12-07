import type { ReactElement } from 'react';
import { COPY_LABELS, LOCAL_LINK_TOOLTIP } from '#src/features/root/RootConfig.ts';
import type { CopyStatus } from '#src/features/root/components/ComponentTypes.ts';

type CopyLinkButtonProps = { status: CopyStatus; local: boolean; onCopy: () => void };

export function CopyLinkButton({ status, local, onCopy }: CopyLinkButtonProps): ReactElement {
  return (
    <button
      type="button"
      className="bg-copy-link"
      title={local ? LOCAL_LINK_TOOLTIP : undefined}
      onClick={onCopy}
    >
      {COPY_LABELS[status]}
    </button>
  );
}
