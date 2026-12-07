import type {
  ExtNode,
  PlacedItem,
  SceneContext,
  SceneNode,
  StructNode,
} from '#src/features/app/AppTypes.ts';
import { folderBadgeOf, nodeDecorationOf } from '#src/features/app/lib/layerDecorations.ts';
import { itemFlags } from '#src/features/app/lib/itemFlags.ts';
import { itemLabel } from '#src/features/app/lib/itemLabel.ts';
import { itemOf } from '#src/features/app/lib/itemOf.ts';
import { plural } from '#src/features/app/lib/plural.ts';
import { shownPath } from '#src/features/app/lib/shownPath.ts';

type NodeDetails = Pick<SceneNode, 'kind' | 'folder' | 'role' | 'title' | 'meta' | 'sub'>;

function fileDetails(context: SceneContext, file: number): NodeDetails {
  const path = context.graph.files[file]?.path ?? '';
  return {
    kind: 'file',
    folder: false,
    role: context.graph.files[file]?.role ?? null,
    title: shownPath(context.graph, path, false),
    meta: `↓${context.degrees.out[file] ?? 0} ↑${context.degrees.in[file] ?? 0}`,
    sub: null,
  };
}

function folderSub(files: number, dirs: number): string {
  const folders = dirs > 0 ? ` · ${plural(dirs, 'dossier', 'dossiers')}` : '';
  return `${plural(files, 'fichier', 'fichiers')}${folders}`;
}

function extDetails(context: SceneContext, item: ExtNode): NodeDetails {
  return {
    kind: 'ext',
    folder: !item.isFile,
    role: null,
    title: `${shownPath(context.graph, item.group, !item.isFile)} — hors du dossier courant`,
    meta: item.side === 'out' ? 'utilisé ↓' : 'utilise ↑',
    sub: `extérieur · ${plural(item.files.length, 'fichier', 'fichiers')}`,
  };
}

function detailsOf(context: SceneContext, node: StructNode | undefined): NodeDetails {
  if (node?.kind === 'file') {
    return fileDetails(context, node.file);
  }
  if (node?.kind === 'ext') {
    return extDetails(context, node);
  }
  const path = node?.path ?? '';
  return {
    kind: 'dir',
    folder: true,
    role: null,
    title: `${shownPath(context.graph, path, true)} — ▸ pour ouvrir · double-clic pour entrer`,
    meta: '',
    sub: node?.open === false ? folderSub(node.files, node.dirs) : '',
  };
}

export function sceneNode(context: SceneContext, item: PlacedItem): SceneNode {
  return {
    key: item.key,
    rect: item.rect,
    label: itemLabel(context.graph, context.structure, item.key),
    ...detailsOf(context, itemOf(context.structure, item.key)),
    decoration: nodeDecorationOf(context.layer, item.key),
    badge: folderBadgeOf(context.layer, item.key),
    ...itemFlags(context, item.key),
  };
}
