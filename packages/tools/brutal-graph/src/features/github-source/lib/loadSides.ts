import type {
  ComparisonRequest,
  GithubComparison,
  GithubLoadOptions,
} from '#src/features/github-source/GithubSourceTypes.ts';
import { comparisonPlan } from '#src/features/github-source/lib/comparisonPlan.ts';
import { finishComparison } from '#src/features/github-source/lib/finishComparison.ts';
import { inPhase } from '#src/features/github-source/lib/inPhase.ts';
import { loadChangedHead } from '#src/features/github-source/lib/loadChangedHead.ts';
import { loadGithubRepo } from '#src/features/github-source/lib/loadGithubRepo.ts';

export async function loadSides(
  request: ComparisonRequest,
  options: GithubLoadOptions,
): Promise<GithubComparison> {
  const plan = comparisonPlan(request);
  const { repository } = request;
  const base = await loadGithubRepo({ ...repository, ref: plan.baseRef }, inPhase(options, 'base'));
  if ('error' in base) {
    return base;
  }
  const head = await loadChangedHead(
    { repository, head: request.pair.head, files: plan.files, base, whole: !plan.exact },
    inPhase(options, 'head'),
  );
  return 'error' in head ? head : finishComparison(request, plan, { base, head: head.value });
}
