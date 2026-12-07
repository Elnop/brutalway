import type { InfoAction, StructNode, Structure, ViewState } from '#src/features/app/AppTypes.ts';
import { itemOf } from '#src/features/app/lib/itemOf.ts';
import { parentOf } from '#src/features/app/lib/parentOf.ts';

const UNFOCUS: InfoAction = {
  label: 'Défocaliser',
  action: { type: 'select', key: null },
  primary: false,
};

function folderToggle(item: StructNode): InfoAction[] {
  if (item.kind !== 'dir') {
    return [];
  }
  return [
    item.open
      ? { label: 'Replier', action: { type: 'collapse', path: item.path }, primary: false }
      : { label: 'Ouvrir', action: { type: 'expand', path: item.path }, primary: false },
  ];
}

function itemActions(item: StructNode): InfoAction[] {
  const folderLike = item.kind === 'dir' || (item.kind === 'ext' && !item.isFile);
  return [
    {
      label: folderLike ? 'Entrer dans ce dossier' : 'Ouvrir ce fichier',
      action: { type: 'enter', key: item.key },
      primary: true,
    },
    ...folderToggle(item),
    UNFOCUS,
  ];
}

function fileActions(state: ViewState): InfoAction[] {
  const pick: InfoAction[] = state.picking
    ? []
    : [{ label: 'Chemin vers…', action: { type: 'pick', open: true }, primary: false }];
  const fromPrevious: InfoAction[] =
    state.previousFile !== null && state.target === null
      ? [
          {
            label: 'Chemin depuis la sélection',
            action: { type: 'pathFromPrevious' },
            primary: false,
          },
        ]
      : [];
  return [...pick, ...fromPrevious, UNFOCUS];
}

export function infoActions(structure: Structure, state: ViewState): InfoAction[] {
  const item = state.selected === null ? undefined : itemOf(structure, state.selected);
  if (item === undefined) {
    return state.cwd === ''
      ? []
      : [
          {
            label: '↑ Dossier parent',
            action: { type: 'go', cwd: parentOf(state.cwd) },
            primary: false,
          },
        ];
  }
  if (item.kind === 'file') {
    return fileActions(state);
  }
  return item.key === structure.root.key ? [UNFOCUS] : itemActions(item);
}
