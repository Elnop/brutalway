import type { GithubRepoRef } from '#src/features/github-source/GithubSourceTypes.ts';

const GITHUB_HOSTS = ['github.com', 'www.github.com'];
const NAME_PATTERN = /^[A-Za-z0-9_.-]+$/u;

function stripSchemeAndHost(input: string): string[] | null {
  const withoutScheme = input.replace(/^https?:\/\//iu, '');
  const segments = withoutScheme.split('/').filter((segment) => segment !== '');
  const first = segments[0] ?? '';
  if (GITHUB_HOSTS.includes(first.toLowerCase())) {
    return segments.slice(1);
  }
  return withoutScheme !== input || first.includes('.') ? null : segments;
}

function refAndSubdir(rest: string[]): Pick<GithubRepoRef, 'ref' | 'subdir'> | null {
  const [marker, ref, ...path] = rest;
  if (marker === undefined) {
    return { ref: null, subdir: null };
  }
  if (marker !== 'tree' || ref === undefined) {
    return null;
  }
  return { ref, subdir: path.length === 0 ? null : path.join('/') };
}

export function parseGithubUrl(input: string): GithubRepoRef | null {
  const segments = stripSchemeAndHost(input.trim().replace(/[?#].*$/u, ''));
  const owner = segments?.[0] ?? '';
  const repo = (segments?.[1] ?? '').replace(/\.git$/u, '');
  const location = refAndSubdir(segments?.slice(2) ?? []);
  if (!NAME_PATTERN.test(owner) || !NAME_PATTERN.test(repo) || location === null) {
    return null;
  }
  return { owner, repo, ...location };
}
