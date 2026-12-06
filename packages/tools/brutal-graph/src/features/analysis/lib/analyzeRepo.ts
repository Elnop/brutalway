import { FORMAT_VERSION } from '#src/shared/graph-format/GraphConfig.ts';
import { countExternals } from '#src/features/analysis/lib/countExternals.ts';
import { createResolver } from '#src/features/analysis/lib/createResolver.ts';
import { dedupeLinks } from '#src/features/analysis/lib/dedupeLinks.ts';
import { fileRole } from '#src/features/analysis/lib/fileRole.ts';
import { findProjects } from '#src/features/analysis/lib/findProjects.ts';
import { internalPackages } from '#src/features/analysis/lib/internalPackages.ts';
import { langOfFile } from '#src/features/analysis/lib/langOfFile.ts';
import { listSourceFiles } from '#src/shared/source-fs/lib/listSourceFiles.ts';
import { markCycles } from '#src/features/analysis/lib/markCycles.ts';
import { projectOf } from '#src/features/analysis/lib/projectOf.ts';
import { scanFiles } from '#src/features/analysis/lib/scanFiles.ts';
import type { AnalyzeOptions, RepoScan } from '#src/features/analysis/types/AnalyzeTypes.ts';
import type { ImportContext } from '#src/features/analysis/types/ResolutionTypes.ts';
import type { Project } from '#src/features/analysis/types/ProjectsTypes.ts';
import type { SourceFs } from '#src/shared/source-fs/SourceFsTypes.ts';
import type { Graph, GraphFile } from '#src/shared/graph-format/GraphTypes.ts';

function relativeToProject(projects: Project[], path: string): string {
  const project = projectOf(projects, path);
  return project.path === '' ? path : path.slice(project.path.length + 1);
}

function describeFile(
  projects: Project[],
  path: string,
  code: string,
  embedSources: boolean,
): GraphFile {
  const file: GraphFile = {
    path,
    role: fileRole(relativeToProject(projects, path)),
    lang: langOfFile(path),
    size: new TextEncoder().encode(code).length,
  };
  return embedSources ? { ...file, content: code } : file;
}

async function buildContext(fs: SourceFs, projects: Project[]): Promise<ImportContext> {
  return {
    resolver: await createResolver(fs, projects),
    packages: internalPackages(projects),
    projects,
  };
}

async function scanRepo(fs: SourceFs): Promise<RepoScan> {
  const paths = listSourceFiles(fs).toSorted();
  const projects = await findProjects(fs);
  const context = await buildContext(fs, projects);
  const codes = await Promise.all(paths.map(async (path) => (await fs.read(path)) ?? ''));
  return { paths, projects, codes, scans: scanFiles(context, paths, codes) };
}

export async function analyzeRepo(fs: SourceFs, options: AnalyzeOptions): Promise<Graph> {
  const repo = await scanRepo(fs);
  const links = dedupeLinks(repo.scans.flatMap((scan) => scan.links));
  const cycles = markCycles(repo.paths.length, links);
  const unresolvedImports = repo.scans.flatMap((scan, from) =>
    scan.unresolved.map((specifier) => ({ from, specifier })),
  );
  return {
    formatVersion: FORMAT_VERSION,
    tool: { name: 'brutal-graph', version: options.toolVersion },
    createdAt: (options.now ?? (() => new Date()))().toISOString(),
    repo: { label: options.label, url: options.url ?? null, commit: options.commit ?? null },
    projects: repo.projects.map(({ path, name }) => ({ path, name })),
    files: repo.paths.map((path, index) =>
      describeFile(repo.projects, path, repo.codes[index] ?? '', options.embedSources === true),
    ),
    edges: links.map((link, index) => ({ ...link, cycle: cycles[index] ?? false })),
    externals: countExternals(repo.scans.flatMap((scan) => scan.externals)),
    unresolved: unresolvedImports.length,
    unresolvedImports,
    assets: repo.scans.reduce((total, scan) => total + scan.assets, 0),
  };
}
