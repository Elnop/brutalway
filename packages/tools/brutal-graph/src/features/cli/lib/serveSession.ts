import { openBrowser } from '#src/features/cli/lib/openBrowser.ts';
import { compareFragment } from '#src/features/cli/lib/compareFragment.ts';
import { errorMessage } from '#src/features/cli/lib/errorMessage.ts';
import { reportFailure } from '#src/features/cli/lib/reportFailure.ts';
import { serveGraph } from '#src/features/cli/lib/serveGraph.ts';
import type { CliArgs, ServeOptions } from '#src/features/cli/CliTypes.ts';

async function started(options: ServeOptions) {
  try {
    return await serveGraph(options);
  } catch (error) {
    reportFailure(errorMessage(error));
    return null;
  }
}

export async function serveSession(options: ServeOptions, args: CliArgs): Promise<number> {
  const served = await started(options);
  if (served === null) {
    return 1;
  }
  const address =
    args.compare === null ? served.url : `${served.url}/${compareFragment(args.compare)}`;
  process.stdout.write(`${address}\n`);
  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.once(signal, () => void served.close());
  }
  if (args.open) {
    openBrowser(address);
  }
  return 0;
}
