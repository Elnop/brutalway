import type {
  ComparisonPlan,
  ComparisonRequest,
} from '#src/features/github-source/GithubSourceTypes.ts';

export function comparisonPlan(request: ComparisonRequest): ComparisonPlan {
  const { compared } = request;
  const baseRef = request.useMergeBase ? compared.mergeBase : request.pair.base;
  const exact = baseRef === compared.mergeBase;
  return { baseRef, exact, files: exact ? compared.files : [] };
}
