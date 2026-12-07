import type { ComparisonOutcome } from '#src/features/app/AppTypes.ts';
import { changesModel } from '#src/features/app/lib/changesModel.ts';
import type { Comparison, ComparisonSource } from '#src/shared/graph-format/GraphTypes.ts';

function failureOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export async function outcomeOf(
  load: (source: ComparisonSource) => Promise<Comparison>,
  source: ComparisonSource,
): Promise<ComparisonOutcome> {
  try {
    return { model: changesModel(await load(source)) };
  } catch (error) {
    return { error: failureOf(error) };
  }
}
