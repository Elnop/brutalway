import type { Project } from '#src/features/analysis/types/ProjectsTypes.ts';

export function internalPackages(projects: Project[]): Map<string, Project> {
  const packages = new Map<string, Project>();
  for (const project of projects) {
    if (project.name !== null && !packages.has(project.name)) {
      packages.set(project.name, project);
    }
  }
  return packages;
}
