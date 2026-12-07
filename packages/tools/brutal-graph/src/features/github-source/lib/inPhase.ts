import type { GithubLoadOptions } from '#src/features/github-source/GithubSourceTypes.ts';

export function inPhase(options: GithubLoadOptions, phase: 'base' | 'head'): GithubLoadOptions {
  const report = options.onProgress;
  return report === undefined
    ? options
    : { ...options, onProgress: (done, total) => report(done, total, phase) };
}
