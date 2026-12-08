import { HOT_OTHERS_KEY } from '#src/features/app/configs/AppConfig.ts';
import type { HotSides, Parsed } from '#src/features/app/AppTypes.ts';
import { entry } from '#src/features/app/lib/fragmentValue.ts';
import { knownFolders } from '#src/features/app/lib/knownFolders.ts';
import type { FragmentRecord } from '#src/shared/fragment-format/FragmentTypes.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

const REST_SUFFIX = `/${HOT_OTHERS_KEY}`;

function isGroupKey(key: string, folders: ReadonlySet<string>): boolean {
  if (key === HOT_OTHERS_KEY || folders.has(key)) {
    return true;
  }
  return key.endsWith(REST_SUFFIX) && isGroupKey(key.slice(0, -REST_SUFFIX.length), folders);
}

export function parseGroups(
  record: FragmentRecord,
  key: string,
  folders: ReadonlySet<string>,
): Parsed<string[]> {
  const values = record[key] ?? [];
  const kept = values.filter((value) => isGroupKey(value, folders));
  return {
    patch: [...new Set(kept)],
    ignored: values
      .filter((value) => !isGroupKey(value, folders))
      .map((value) => entry(key, value)),
  };
}

export function parseSides(record: FragmentRecord, graph: Graph): HotSides {
  const folders = knownFolders(graph);
  const by = parseGroups(record, 'by', folders);
  const imp = parseGroups(record, 'imp', folders);
  return { by: by.patch, imp: imp.patch, ignored: [...by.ignored, ...imp.ignored] };
}
