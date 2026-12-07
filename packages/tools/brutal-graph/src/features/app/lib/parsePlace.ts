import type { Parsed, UrlViewState } from '#src/features/app/AppTypes.ts';
import { folderExists } from '#src/features/app/lib/folderExists.ts';
import { entry, firstOf, ignoredWhen } from '#src/features/app/lib/fragmentValue.ts';
import { parseSelection } from '#src/features/app/lib/parseSelection.ts';
import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type Place = Pick<UrlViewState, 'cwd' | 'selected' | 'expanded' | 'collapsed'>;

function parseCwd(record: FragmentRecord, graph: Graph): Parsed<Pick<UrlViewState, 'cwd'>> {
  const { value, extra } = firstOf(record, 'cwd');
  const usable = value !== null && value !== '' && folderExists(graph, value);
  return {
    patch: { cwd: usable ? value : '' },
    ignored: [...ignoredWhen(!usable, 'cwd', value), ...extra],
  };
}

function usableFolder(graph: Graph, path: string): boolean {
  return path !== '' && folderExists(graph, path);
}

function parseFolders(record: FragmentRecord, graph: Graph, key: string): Parsed<Set<string>> {
  const paths = record[key] ?? [];
  return {
    patch: new Set(paths.filter((path) => usableFolder(graph, path))),
    ignored: paths.filter((path) => !usableFolder(graph, path)).map((path) => entry(key, path)),
  };
}

export function parsePlace(record: FragmentRecord, graph: Graph): Parsed<Place> {
  const cwd = parseCwd(record, graph);
  const selection = parseSelection(record, graph);
  const open = parseFolders(record, graph, 'open');
  const shut = parseFolders(record, graph, 'shut');
  return {
    patch: { ...cwd.patch, ...selection.patch, expanded: open.patch, collapsed: shut.patch },
    ignored: [...cwd.ignored, ...selection.ignored, ...open.ignored, ...shut.ignored],
  };
}
