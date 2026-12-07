import { RECORDED_SIDES } from '#src/features/github-source/GithubSourceConfig.ts';
import type { GithubAnalyze, GithubSide } from '#src/features/github-source/GithubSourceTypes.ts';

type RecordedSides = {
  analyze: GithubAnalyze;
  read: (revision: string, path: string) => Promise<string | null>;
};

export function recordedSides(analyze: GithubAnalyze): RecordedSides {
  const sides = new Map<string, GithubSide>();
  return {
    analyze: (side, label) => {
      sides.delete(side.commit);
      sides.set(side.commit, side);
      const oldest = sides.keys().next().value;
      if (sides.size > RECORDED_SIDES && oldest !== undefined) {
        sides.delete(oldest);
      }
      return analyze(side, label);
    },
    read: async (revision, path) => (await sides.get(revision)?.fs.read(path)) ?? null,
  };
}
