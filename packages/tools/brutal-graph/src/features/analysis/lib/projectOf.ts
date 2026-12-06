import type { Project } from '#src/features/analysis/types/ProjectsTypes.ts';

function contains(project: Project, filePath: string): boolean {
  return project.path === '' || filePath.startsWith(`${project.path}/`);
}

export function projectOf(projects: Project[], filePath: string): Project {
  let best: Project | undefined;
  for (const project of projects) {
    if (contains(project, filePath) && (!best || project.path.length > best.path.length)) {
      best = project;
    }
  }
  return best ?? { path: '', name: null, tsconfigPath: null, packageJson: null };
}
