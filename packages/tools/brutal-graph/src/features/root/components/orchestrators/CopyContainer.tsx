import type { ReactElement } from 'react';
import { CopyLinkButton } from '#src/features/root/components/presenters/CopyLinkButton.tsx';
import { useCopyLink } from '#src/features/root/hooks/useCopyLink.ts';

type CopyContainerProps = { shareUrl: (() => string) | undefined; local: boolean };

export function CopyContainer({ shareUrl, local }: CopyContainerProps): ReactElement {
  const { status, copy } = useCopyLink(shareUrl);
  return <CopyLinkButton status={status} local={local} onCopy={copy} />;
}
