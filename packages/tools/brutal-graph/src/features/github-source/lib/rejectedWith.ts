import type { GithubLoadError } from '#src/features/github-source/GithubSourceTypes.ts';

export function rejectedWith(error: GithubLoadError): never {
  throw new Error(error.message);
}
