import { isPathSpecifier } from '#src/features/analysis/lib/isPathSpecifier.ts';
import { exportsTarget } from '#src/features/analysis/lib/exportsTarget.ts';
import { joinPath } from '#src/features/analysis/lib/joinPath.ts';
import { packageNameOf } from '#src/features/analysis/lib/packageNameOf.ts';
import { projectOf } from '#src/features/analysis/lib/projectOf.ts';
import { sourceOfBuild } from '#src/features/analysis/lib/sourceOfBuild.ts';
import { withoutQuery } from '#src/features/analysis/lib/withoutQuery.ts';
import type { ImportRequest } from '#src/features/analysis/types/ImportsTypes.ts';
import type { Project } from '#src/features/analysis/types/ProjectsTypes.ts';
import type { ImportContext, Resolution } from '#src/features/analysis/types/ResolutionTypes.ts';

function packageTarget(project: Project, subpath: string): string {
  const packageJson = project.packageJson ?? {};
  const main = packageJson['main'];
  const entry = typeof main === 'string' ? main : 'index';
  return exportsTarget(packageJson, subpath) ?? (subpath === '.' ? entry : subpath);
}

function internalPackageFile(context: ImportContext, specifier: string): Resolution | null {
  const name = packageNameOf(specifier);
  const project = name === null ? undefined : context.packages.get(name);
  if (name === null || project === undefined) {
    return null;
  }
  const source = sourceOfBuild(packageTarget(project, `.${specifier.slice(name.length)}`));
  if (source === null) {
    return null;
  }
  const resolution = context.resolver.resolve(
    joinPath(project.path, 'package.json'),
    `./${source}`,
    project,
  );
  return resolution.kind === 'file' ? resolution : null;
}

function stylesheetSibling(
  context: ImportContext,
  fromPath: string,
  raw: ImportRequest,
): Resolution | null {
  if (raw.kind !== 'css' || isPathSpecifier(raw.specifier)) {
    return null;
  }
  const project = projectOf(context.projects, fromPath);
  const resolution = context.resolver.resolve(fromPath, `./${raw.specifier}`, project);
  return resolution.kind === 'file' ? resolution : null;
}

export function resolveImport(
  context: ImportContext,
  fromPath: string,
  queried: ImportRequest,
): Resolution {
  const raw = { ...queried, specifier: withoutQuery(queried.specifier) };
  const sibling = stylesheetSibling(context, fromPath, raw);
  if (sibling) {
    return sibling;
  }
  const direct = context.resolver.resolve(
    fromPath,
    raw.specifier,
    projectOf(context.projects, fromPath),
  );
  if (direct.kind !== 'external') {
    return direct;
  }
  return internalPackageFile(context, raw.specifier) ?? direct;
}
