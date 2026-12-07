import type { ChangesModel, ItemKey, NodeDecoration } from '#src/features/app/AppTypes.ts';

export function changeNodeDecoration(model: ChangesModel, key: ItemKey): NodeDecoration | null {
  if (model.index.removedDeps.has(key)) {
    return { className: 'bg-change-removed' };
  }
  if (!key.startsWith('f:')) {
    return null;
  }
  const file = Number(key.slice(2));
  const { index } = model;
  if (index.removedFiles.has(file)) {
    return { className: 'bg-change-removed' };
  }
  if (index.addedFiles.has(file)) {
    return { className: 'bg-change-added' };
  }
  return index.changedFiles.has(file) ? { className: 'bg-change-changed' } : null;
}
