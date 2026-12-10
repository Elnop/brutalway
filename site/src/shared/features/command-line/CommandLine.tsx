import type { CopyStatus } from '@/shared/features/command-line/ClipboardTypes.ts';
import { useCopyToClipboard } from '@/shared/features/command-line/useCopyToClipboard.ts';

const DEFAULT_COMMAND = 'npm create brutal my-app';

const STATUS_LABELS: Record<CopyStatus, string> = {
  idle: 'copy',
  copied: 'copied',
  failed: 'failed',
};

type CommandLineProps = {
  shadow: 'yellow' | 'paper';
  command?: string;
};

export function CommandLine({ shadow, command = DEFAULT_COMMAND }: CommandLineProps) {
  const { status, copy } = useCopyToClipboard(command);
  return (
    <button
      type="button"
      className={`command command-${shadow}`}
      onClick={copy}
      aria-label={`Copy ${command}`}
    >
      <code>{command}</code>
      <span className={`command-status command-status-${status}`} aria-live="polite">
        {STATUS_LABELS[status]}
      </span>
    </button>
  );
}
