import { createResolver } from '#src/features/analysis/lib/createResolver.ts';
import { findProjects } from '#src/features/analysis/lib/findProjects.ts';
import { internalPackages } from '#src/features/analysis/lib/internalPackages.ts';
import type { ImportContext } from '#src/features/analysis/types/ResolutionTypes.ts';
import { stubSourceFs } from '#test/support/lib/stubSourceFs.ts';

export async function stubImportContext(files: Record<string, string>): Promise<ImportContext> {
  const fs = stubSourceFs(files);
  const projects = await findProjects(fs);
  return {
    resolver: await createResolver(fs, projects),
    packages: internalPackages(projects),
    projects,
  };
}
