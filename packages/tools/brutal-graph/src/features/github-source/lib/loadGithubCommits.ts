import {
  COMMITS_PER_PAGE,
  GITHUB_API_ORIGIN,
} from '#src/features/github-source/GithubSourceConfig.ts';
import type {
  GithubCommits,
  GithubCommitsTarget,
  GithubFetch,
} from '#src/features/github-source/GithubSourceTypes.ts';
import { commitOfEntry } from '#src/features/github-source/lib/commitOfEntry.ts';
import { encodedRepo } from '#src/features/github-source/lib/encodedPath.ts';
import { fetchJson } from '#src/features/github-source/lib/fetchJson.ts';

function commitsUrl(target: GithubCommitsTarget): string {
  const repository = { owner: target.owner, repo: target.repo, ref: null, subdir: null };
  const from = target.from === null ? '' : `&sha=${encodeURIComponent(target.from)}`;
  const root = `${GITHUB_API_ORIGIN}/repos/${encodedRepo(repository)}`;
  return `${root}/commits?per_page=${COMMITS_PER_PAGE}${from}`;
}

export async function loadGithubCommits(
  target: GithubCommitsTarget,
  options: { fetch: GithubFetch },
): Promise<GithubCommits> {
  const url = commitsUrl(target);
  const payload = await fetchJson(options.fetch, url);
  if ('error' in payload) {
    return payload;
  }
  if (!Array.isArray(payload.value)) {
    return { error: { code: 'network', message: `Réponse GitHub inattendue (${url}).` } };
  }
  return { commits: payload.value.flatMap(commitOfEntry) };
}
