import { BOX_FILLS } from '#src/features/app/configs/AppConfig.ts';
import type { PlacedItem, SceneBox, SceneContext } from '#src/features/app/AppTypes.ts';
import { filesUnder } from '#src/features/app/lib/filesUnder.ts';
import { itemFlags } from '#src/features/app/lib/itemFlags.ts';
import { itemLabel } from '#src/features/app/lib/itemLabel.ts';
import { itemOf } from '#src/features/app/lib/itemOf.ts';
import { plural } from '#src/features/app/lib/plural.ts';
import { shownPath } from '#src/features/app/lib/shownPath.ts';

const ROOT_HEAD_TITLE = 'Dossier courant';
const BOX_HEAD_TITLE = 'Clic pour sélectionner · ▾ pour replier · double-clic pour entrer';

export function sceneBox(context: SceneContext, item: PlacedItem): SceneBox {
  const { graph, structure } = context;
  const node = itemOf(structure, item.key);
  const path = node?.kind === 'dir' ? node.path : '';
  const count = filesUnder(graph, structure, path).length;
  return {
    key: item.key,
    path,
    rect: item.rect,
    fill: item.depth % BOX_FILLS,
    label: itemLabel(graph, structure, item.key),
    count: String(count),
    title: `${shownPath(graph, path, true)} — ${plural(count, 'fichier', 'fichiers')}`,
    headTitle: item.parent === null ? ROOT_HEAD_TITLE : BOX_HEAD_TITLE,
    root: item.parent === null,
    ...itemFlags(context, item.key),
  };
}
