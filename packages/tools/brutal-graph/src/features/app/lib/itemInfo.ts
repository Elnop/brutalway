import type {
  Focus,
  InfoItem,
  InfoModel,
  InfoScope,
  StructNode,
} from '#src/features/app/AppTypes.ts';
import { filesUnder } from '#src/features/app/lib/filesUnder.ts';
import { leafKeysOf } from '#src/features/app/lib/leafKeysOf.ts';
import { neighbourItems } from '#src/features/app/lib/neighbourItems.ts';
import { reachFacts } from '#src/features/app/lib/reachFacts.ts';

type GroupNode = Exclude<StructNode, { kind: 'file' | 'dep' }>;

function memberFiles(scope: InfoScope, item: GroupNode): InfoItem[] {
  const { files } = scope.graph;
  if (item.kind === 'ext') {
    return item.files
      .map((file) => ({ label: files[file]?.path ?? '', key: null, file }))
      .toSorted((left, right) => left.label.localeCompare(right.label));
  }
  const prefix = item.path === '' ? 0 : item.path.length + 1;
  return filesUnder(scope.graph, scope.structure, item.path).map((file) => ({
    label: (files[file]?.path ?? '').slice(prefix),
    key: null,
    file,
  }));
}

function headingOf(scope: InfoScope, item: GroupNode): Pick<InfoModel, 'title' | 'subtitle'> {
  if (item.kind === 'ext') {
    return { title: item.group, subtitle: 'Hors du dossier courant' };
  }
  return {
    title: item.path === '' ? scope.graph.repo.label : item.path,
    subtitle: item.open ? 'Dossier ouvert' : 'Dossier replié',
  };
}

export function itemInfo(scope: InfoScope, item: GroupNode, focus: Focus): InfoModel {
  const sources = new Set(item.kind === 'ext' ? [item.key] : leafKeysOf(item));
  const uses = neighbourItems(scope, sources, true);
  const usedBy = neighbourItems(scope, sources, false);
  const members = memberFiles(scope, item);
  const outside = item.kind === 'ext';
  return {
    ...headingOf(scope, item),
    facts: [
      [outside ? 'fichiers concernés' : 'fichiers', String(members.length)],
      ['éléments utilisés', String(uses.length)],
      ['éléments clients', String(usedBy.length)],
      ...reachFacts(focus),
    ],
    lists: [
      { label: 'Utilise (à ce niveau)', items: uses },
      { label: 'Utilisé par (à ce niveau)', items: usedBy },
      { label: outside ? 'Fichiers concernés' : 'Fichiers', items: members },
    ],
    file: null,
  };
}
