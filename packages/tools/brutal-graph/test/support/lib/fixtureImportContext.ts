import { createResolver } from '#src/features/analysis/lib/createResolver.ts';
import { internalPackages } from '#src/features/analysis/lib/internalPackages.ts';
import type { ImportContext } from '#src/features/analysis/types/ResolutionTypes.ts';
import { fixtureProjects } from '#test/support/lib/fixtureProjects.ts';

export async function fixtureImportContext(): Promise<ImportContext> {
  const { fs, projects } = await fixtureProjects();
  return {
    resolver: await createResolver(fs, projects),
    packages: internalPackages(projects),
    projects,
  };
}
