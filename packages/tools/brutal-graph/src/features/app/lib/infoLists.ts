import { EMPTY_TEXTS } from '#src/features/app/configs/AppConfig.ts';
import type { InfoItem, InfoList, PanelItem, PanelList } from '#src/features/app/AppTypes.ts';
import { depKeyOf } from '#src/features/app/lib/depKey.ts';
import { depSwatchOf } from '#src/features/app/lib/depSwatchOf.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function roleSwatch(graph: Graph, file: number): string {
  return `bg-role-${graph.files[file]?.role ?? 'module'}`;
}

type Swatches = ReadonlyMap<string, string>;

function swatchOf(graph: Graph, depSwatches: Swatches, key: string): string {
  if (key.startsWith('f:')) {
    return roleSwatch(graph, Number(key.slice(2)));
  }
  if (key.startsWith('x:')) {
    return depSwatches.get(key) ?? 'bg-swatch-ext';
  }
  return key.startsWith('d:') ? 'bg-swatch-folded' : 'bg-swatch-ext';
}

function panelItem(graph: Graph, depSwatches: Swatches, item: InfoItem): PanelItem {
  if (item.file !== null) {
    const { file } = item;
    return {
      id: `file:${file}`,
      label: item.label,
      swatch: roleSwatch(graph, file),
      action: { type: 'revealFile', file },
    };
  }
  const key = item.key ?? '';
  return {
    id: key,
    label: item.label,
    swatch: swatchOf(graph, depSwatches, key),
    action: { type: 'select', key },
  };
}

export function infoLists(graph: Graph, lists: InfoList[]): PanelList[] {
  const depSwatches = new Map(
    graph.externals.map((external) => [depKeyOf(external.id), depSwatchOf(external)]),
  );
  return lists.map((list) => ({
    label: list.label,
    empty: EMPTY_TEXTS[list.label] ?? '',
    items: list.items.map((item) => panelItem(graph, depSwatches, item)),
    ...(list.link === undefined ? {} : { link: list.link }),
  }));
}
