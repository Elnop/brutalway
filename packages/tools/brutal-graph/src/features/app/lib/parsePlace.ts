import type { Parsed, UrlViewState } from '#src/features/app/AppTypes.ts';
import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';
import { entry, firstOf, ignoredWhen } from '#src/features/app/lib/fragmentValue.ts';
import { parseSelection } from '#src/features/app/lib/parseSelection.ts';
import { parseTarget } from '#src/features/app/lib/parseTarget.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

type Folders = ReadonlySet<string>;

type Place = Pick<UrlViewState, 'cwd' | 'selected' | 'target' | 'expanded' | 'collapsed'>;

function parseCwd(record: FragmentRecord, folders: Folders): Parsed<Pick<UrlViewState, 'cwd'>> {
  const { value, extra } = firstOf(record, 'cwd');
  const usable = value !== null && value !== '' && folders.has(value);
  return {
    patch: { cwd: usable ? value : '' },
    ignored: [...ignoredWhen(!usable, 'cwd', value), ...extra],
  };
}

function usableFolder(folders: Folders, path: string): boolean {
  return path !== '' && folders.has(path);
}

function parseFolders(record: FragmentRecord, folders: Folders, key: string): Parsed<Set<string>> {
  const paths = record[key] ?? [];
  return {
    patch: new Set(paths.filter((path) => usableFolder(folders, path))),
    ignored: paths.filter((path) => !usableFolder(folders, path)).map((path) => entry(key, path)),
  };
}

export function parsePlace(record: FragmentRecord, graph: Graph, folders: Folders): Parsed<Place> {
  const cwd = parseCwd(record, folders);
  const selection = parseSelection(record, graph, folders);
  const target = parseTarget(record, graph, selection.patch.selected);
  const open = parseFolders(record, folders, 'open');
  const shut = parseFolders(record, folders, 'shut');
  return {
    patch: {
      ...cwd.patch,
      ...selection.patch,
      ...target.patch,
      expanded: open.patch,
      collapsed: shut.patch,
    },
    ignored: [
      ...cwd.ignored,
      ...selection.ignored,
      ...target.ignored,
      ...open.ignored,
      ...shut.ignored,
    ],
  };
}
