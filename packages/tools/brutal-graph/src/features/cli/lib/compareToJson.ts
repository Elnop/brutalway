import type { Analyze, CliArgs, CompareSpec } from '#src/features/cli/CliTypes.ts';
import { compareStates } from '#src/features/cli/lib/compareStates.ts';
import { errorMessage } from '#src/features/cli/lib/errorMessage.ts';
import { sideLoader } from '#src/features/cli/lib/sideLoader.ts';
import { reportFailure } from '#src/features/cli/lib/reportFailure.ts';
import { writeJsonDiff } from '#src/features/cli/lib/writeJsonDiff.ts';

type JsonCompare = CliArgs & { compare: CompareSpec; json: string };

export async function compareToJson(
  root: string,
  args: JsonCompare,
  analyze: Analyze,
): Promise<number> {
  const compared = await compareStates(root, args.compare, sideLoader(root, analyze));
  if ('error' in compared) {
    reportFailure(compared.error);
    return 2;
  }
  if (args.ignoredWithCompare.length > 0) {
    reportFailure(`${args.ignoredWithCompare.join(', ')} ignored with --compare`);
  }
  try {
    await writeJsonDiff(compared.diff, args.json);
    return 0;
  } catch (error) {
    return reportFailure(`cannot write ${args.json}: ${errorMessage(error)}`);
  }
}
