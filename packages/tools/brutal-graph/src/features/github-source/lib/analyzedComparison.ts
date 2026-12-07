import type {
  GithubAnalyze,
  GithubComparison,
} from '#src/features/github-source/GithubSourceTypes.ts';
import type { Comparison } from '#src/shared/graph-format/GraphTypes.ts';
import { diffGraphs } from '#src/shared/graph-format/lib/diffGraphs.ts';

type LoadedComparison = Exclude<GithubComparison, { error: unknown }>;

export async function analyzedComparison(
  loaded: LoadedComparison,
  label: string,
  analyze: GithubAnalyze,
): Promise<Comparison> {
  const [base, head] = await Promise.all([
    analyze(loaded.base, label),
    analyze(loaded.head, label),
  ]);
  const diff = diffGraphs(base, head, loaded.renames, loaded.changed);
  return { base, head, diff, truncated: loaded.truncated };
}
