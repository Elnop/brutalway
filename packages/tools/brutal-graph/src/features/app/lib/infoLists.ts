import { EMPTY_TEXTS } from '#src/features/app/AppConfig.ts';
import type { InfoItem, InfoList, PanelItem, PanelList } from '#src/features/app/AppTypes.ts';
import { depKeyOf } from '#src/features/app/lib/depKey.ts';
import { depSwatchOf } from '#src/features/app/lib/depSwatchOf.ts';
import type { Graph } from '#src/shared/graph-format/GraphTypes.ts';

function roleSwatch(graph: Graph, file: number): string {
  return `bg-role-${graph.files[file]?.role ?? 'module'}`;
}

function depSwatch(graph: Graph, key: string): string {
  const external = graph.externals.find((candidate) => depKeyOf(candidate.id) === key);
  return external === undefined ? 'bg-swatch-ext' : depSwatchOf(external);
}

function swatchOf(graph: Graph, key: string): string {
  if (key.startsWith('f:')) {
    return roleSwatch(graph, Number(key.slice(2)));
  }
  if (key.startsWith('x:')) {
    return depSwatch(graph, key);
  }
  return key.startsWith('d:') ? 'bg-swatch-folded' : 'bg-swatch-ext';
}

function panelItem(graph: Graph, item: InfoItem): PanelItem {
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
    swatch: swatchOf(graph, key),
    action: { type: 'select', key },
  };
}

export function infoLists(graph: Graph, lists: InfoList[]): PanelList[] {
  return lists.map((list) => ({
    label: list.label,
    empty: EMPTY_TEXTS[list.label] ?? '',
    items: list.items.map((item) => panelItem(graph, item)),
  }));
}
