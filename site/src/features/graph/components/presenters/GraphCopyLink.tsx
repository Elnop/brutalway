import type { CopyStatus } from '@/shared/command-line/ClipboardTypes.ts';
import { useCopyToClipboard } from '@/shared/command-line/useCopyToClipboard.ts';

const STATUS_LABELS: Record<CopyStatus, string> = {
  idle: 'Copy link',
  copied: 'Copied',
  failed: 'Copy failed',
};

export function GraphCopyLink() {
  const { status, copy } = useCopyToClipboard(window.location.href);
  return (
    <button type="button" className="graph-copy-link" onClick={copy}>
      <span aria-live="polite">{STATUS_LABELS[status]}</span>
    </button>
  );
}
