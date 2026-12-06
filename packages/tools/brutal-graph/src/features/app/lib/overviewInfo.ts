import type { InfoItem, InfoModel, InfoScope, ItemKey } from '#src/features/app/AppTypes.ts';
import { filesUnder } from '#src/features/app/lib/filesUnder.ts';
import { unresolvedList } from '#src/features/app/lib/unresolvedList.ts';
import { itemLabel } from '#src/features/app/lib/itemLabel.ts';

function itemsOf(scope: InfoScope, keys: ItemKey[]): InfoItem[] {
  return keys.map((key) => ({
    label: itemLabel(scope.graph, scope.structure, key),
    key,
    file: null,
  }));
}

function importsAcross(scope: InfoScope, prefix: string, end: 'a' | 'b'): number {
  return scope.edges
    .filter((edge) => edge[end].startsWith(prefix))
    .reduce((total, edge) => total + edge.n, 0);
}

function subfolderKeys(scope: InfoScope): ItemKey[] {
  const sized = scope.structure.root.children.flatMap((child) =>
    child.kind === 'dir'
      ? [{ key: child.key, size: filesUnder(scope.graph, scope.structure, child.path).length }]
      : [],
  );
  return sized
    .toSorted((left, right) => right.size - left.size || left.key.localeCompare(right.key))
    .map((entry) => entry.key);
}

function keysOn(scope: InfoScope, side: 'in' | 'out'): ItemKey[] {
  return scope.structure.ext.filter((item) => item.side === side).map((item) => item.key);
}

export function overviewInfo(scope: InfoScope): InfoModel {
  const { cwd, root, leafOf } = scope.structure;
  const subfolders = subfolderKeys(scope);
  const unresolved = unresolvedList(scope);
  return {
    title: cwd === '' ? scope.graph.repo.label : cwd,
    subtitle: 'Dossier courant',
    facts: [
      ['fichiers', String(leafOf.size)],
      ['sous-dossiers', String(subfolders.length)],
      ['fichiers directs', String(root.children.filter((child) => child.kind === 'file').length)],
      ['imports vers l’extérieur', String(importsAcross(scope, 'o:', 'b'))],
      ['imports depuis l’extérieur', String(importsAcross(scope, 'i:', 'a'))],
    ],
    lists: [
      { label: 'Sous-dossiers', items: itemsOf(scope, subfolders) },
      { label: 'Dépendances extérieures', items: itemsOf(scope, keysOn(scope, 'out')) },
      { label: 'Utilisé depuis l’extérieur par', items: itemsOf(scope, keysOn(scope, 'in')) },
      ...(unresolved === null ? [] : [unresolved]),
    ],
    file: null,
  };
}
