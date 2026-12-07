import type { Structure } from '#src/features/app/AppTypes.ts';

export function unknownCallers(structure: Structure): ReadonlySet<number> {
  return new Set(
    structure.deps.filter((dep) => dep.external.scope === 'unknown').flatMap((dep) => dep.files),
  );
}
