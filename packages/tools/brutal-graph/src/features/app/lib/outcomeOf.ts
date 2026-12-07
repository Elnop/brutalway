import type { ComparisonOutcome } from '#src/features/app/AppTypes.ts';
import { changesModel } from '#src/features/app/lib/changesModel.ts';
import type {
  Comparison,
  ComparisonLoadOptions,
  ComparisonSource,
} from '#src/shared/graph-format/GraphTypes.ts';

type Load = (source: ComparisonSource, options?: ComparisonLoadOptions) => Promise<Comparison>;

function failureOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export async function outcomeOf(
  load: Load,
  source: ComparisonSource,
  signal: AbortSignal,
): Promise<ComparisonOutcome> {
  try {
    return { model: changesModel(await load(source, { signal })) };
  } catch (error) {
    return { error: failureOf(error) };
  }
}
