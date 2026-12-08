import type { RefObject } from 'react';
import type {
  DrawingContent,
  ExportAction,
  ExportContent,
  ExportEvent,
  ExportState,
} from '#src/features/app/AppTypes.ts';
import { useBrowserDelivery } from '#src/features/app/hooks/useBrowserDelivery.ts';
import { useBrowserPaintDom } from '#src/features/app/hooks/useBrowserPaintDom.ts';
import { launchExport } from '#src/features/app/lib/launchExport.ts';

type RunInput = {
  root: RefObject<HTMLElement | null>;
  content: ExportContent | DrawingContent;
  state: ExportState;
  dispatch: (event: ExportEvent) => void;
};

type Runner = { canCopy: boolean; run: (action: ExportAction) => void };

export function useExportRun(input: RunInput): Runner {
  const dom = useBrowserPaintDom();
  const browser = useBrowserDelivery();
  const { format, framing } = input.state;
  function run(action: ExportAction): void {
    const job = {
      env: { dom, delivery: browser.delivery },
      root: input.root.current?.closest('.bg-app') ?? null,
      content: input.content,
      dispatch: input.dispatch,
    };
    launchExport(job, { format, framing, action });
  }
  return { canCopy: browser.canCopy, run };
}
