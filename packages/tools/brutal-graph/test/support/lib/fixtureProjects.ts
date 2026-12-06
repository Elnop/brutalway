import { findProjects } from '#src/features/analysis/lib/findProjects.ts';
import type { Project } from '#src/features/analysis/types/ProjectsTypes.ts';
import type { SourceFs } from '#src/features/analysis/types/SourceFsTypes.ts';
import { fixtureFs } from '#test/support/lib/fixtureFs.ts';

export async function fixtureProjects(): Promise<{ fs: SourceFs; projects: Project[] }> {
  const fs = await fixtureFs();
  return { fs, projects: await findProjects(fs) };
}
