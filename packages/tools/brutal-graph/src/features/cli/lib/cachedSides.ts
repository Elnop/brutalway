import type { LoadSide, Side } from '#src/features/cli/CliTypes.ts';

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
    pending.catch(() => known.delete(commit));
    known.set(commit, pending);
    const oldest = known.keys().next().value;
    if (known.size > capacity && oldest !== undefined) {
      known.delete(oldest);
    }
    return pending;
  };
}
