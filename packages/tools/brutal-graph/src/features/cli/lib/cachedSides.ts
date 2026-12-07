import type { LoadSide, Side } from '#src/features/cli/CliTypes.ts';

function evictOldest(known: Map<string, Promise<Side>>, capacity: number): void {
  const oldest = known.keys().next().value;
  if (known.size > capacity && oldest !== undefined) {
    known.delete(oldest);
  }
}

function forgetOnFailure(
  known: Map<string, Promise<Side>>,
  commit: string,
  pending: Promise<Side>,
) {
  pending.catch(() => {
    if (known.get(commit) === pending) {
      known.delete(commit);
    }
  });
}

export function cachedSides(load: LoadSide, capacity: number): LoadSide {
  const known = new Map<string, Promise<Side>>();
  return function cached(commit) {
    if (commit === null) {
      return load(null);
    }
    const hit = known.get(commit);
    if (hit !== undefined) {
      known.delete(commit);
      known.set(commit, hit);
      return hit;
    }
    const pending = load(commit);
    forgetOnFailure(known, commit, pending);
    known.set(commit, pending);
    evictOldest(known, capacity);
    return pending;
  };
}
