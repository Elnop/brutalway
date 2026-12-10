import { SITE_URL } from '@/shared/features/links/LinksConfig.ts';
import type { CopyStatus } from '@/shared/features/command-line/ClipboardTypes.ts';
import { useCopyToClipboard } from '@/shared/features/command-line/useCopyToClipboard.ts';
import { useLocation } from '@/shared/features/location/useLocation.ts';

const STATUS_LABELS: Record<CopyStatus, string> = {
  idle: 'Copy link',
  copied: 'Copied',
  failed: 'Copy failed',
};

export function GraphCopyLink() {
  const { pathname, search } = useLocation();
  const { status, copy } = useCopyToClipboard(`${SITE_URL}${pathname}${search}`);
  return (
    <button type="button" className="graph-copy-link" onClick={copy}>
      <span aria-live="polite">{STATUS_LABELS[status]}</span>
    </button>
  );
}
