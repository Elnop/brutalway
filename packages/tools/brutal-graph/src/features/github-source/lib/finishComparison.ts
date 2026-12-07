import { COMPARE_FILES_LIMIT } from '#src/features/github-source/GithubSourceConfig.ts';
import type {
  ComparisonPlan,
  ComparisonRequest,
  GithubComparison,
  GithubSide,
} from '#src/features/github-source/GithubSourceTypes.ts';
import { renamesOf } from '#src/features/github-source/lib/renamesOf.ts';
import { changedPaths } from '#src/shared/graph-format/lib/changedPaths.ts';
import { listSourceFiles } from '#src/shared/source-fs/lib/listSourceFiles.ts';

type Sides = { base: GithubSide; head: GithubSide };

export async function finishComparison(
  request: ComparisonRequest,
  plan: ComparisonPlan,
  sides: Sides,
): Promise<GithubComparison> {
  const renames = renamesOf(plan.files);
  const paths = listSourceFiles(sides.head.fs);
  return {
    ...sides,
    renames,
    changed: await changedPaths(sides.base.fs, sides.head.fs, paths, renames),
    requestedBase: request.pair.base,
    mergeBase: request.compared.mergeBase,
    truncated: plan.exact && plan.files.length >= COMPARE_FILES_LIMIT,
  };
}
