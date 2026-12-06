import { fileCandidates } from '#src/features/analysis/lib/fileCandidates.ts';

export function findFile(files: Set<string>, base: string | null): string | undefined {
  return base === null ? undefined : fileCandidates(base).find((candidate) => files.has(candidate));
}
