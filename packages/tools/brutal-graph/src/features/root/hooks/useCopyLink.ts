import { useCallback, useEffect, useState } from 'react';
import { COPIED_RESET_MS } from '#src/features/root/RootConfig.ts';
import type { CopyStatus } from '#src/features/root/components/ComponentTypes.ts';

type CopyLink = { status: CopyStatus; copy: () => void };

async function copyOutcome(url: string): Promise<CopyStatus> {
  try {
    await navigator.clipboard.writeText(url);
    return 'copied';
  } catch {
    return 'failed';
  }
}

export function useCopyLink(shareUrl: (() => string) | undefined): CopyLink {
  const [status, setStatus] = useState<CopyStatus>('idle');
  useEffect(() => {
    if (status === 'idle') {
      return undefined;
    }
    const timer = setTimeout(() => setStatus('idle'), COPIED_RESET_MS);
    return () => clearTimeout(timer);
  }, [status]);
  const copy = useCallback(() => {
    void copyOutcome(shareUrl?.() ?? window.location.href).then(setStatus);
  }, [shareUrl]);
  return { status, copy };
}
