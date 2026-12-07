import { useCopyToClipboard } from '@/shared/command-line/useCopyToClipboard.ts';

export function GraphCopyLink() {
  const { status, copy } = useCopyToClipboard(window.location.href);
  return (
    <button type="button" className="graph-copy-link" onClick={copy}>
      {status === 'copied' ? 'Copied' : 'Copy link'}
    </button>
  );
}
