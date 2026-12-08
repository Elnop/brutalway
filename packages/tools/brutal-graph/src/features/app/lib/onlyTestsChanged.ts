import type { ChangesModel, UrlViewState } from '#src/features/app/AppTypes.ts';

type Shown = Pick<UrlViewState, 'hideTests' | 'hideInactive'>;

export function onlyTestsChanged(model: ChangesModel, shown: Shown): boolean {
  if (!shown.hideTests || !shown.hideInactive || model.index.touched.size === 0) {
    return false;
  }
  return [...model.index.touched].every((file) => model.drawn.files[file]?.role === 'test');
}
