import type {
  ExtNode,
  NodeDetails,
  PlacedItem,
  SceneContext,
  SceneNode,
  StructNode,
} from '#src/features/app/AppTypes.ts';
import { depDetails } from '#src/features/app/lib/depDetails.ts';
import { folderBadgeOf, nodeDecorationOf } from '#src/features/app/lib/layerDecorations.ts';
import { itemFlags } from '#src/features/app/lib/itemFlags.ts';
import { itemLabel } from '#src/features/app/lib/itemLabel.ts';
import { itemOf } from '#src/features/app/lib/itemOf.ts';
import { plural } from '#src/features/app/lib/plural.ts';
import { shownPath } from '#src/features/app/lib/shownPath.ts';
import { unknownCallBadge } from '#src/features/app/lib/unknownCallBadge.ts';

function fileDetails(context: SceneContext, file: number): NodeDetails {
  const path = context.graph.files[file]?.path ?? '';
  const note = context.unknownCallers.has(file) ? ' — appelle une cible réseau inconnue' : '';
  return {
    kind: 'file',
    variant: null,
    folder: false,
    role: context.graph.files[file]?.role ?? null,
    title: `${shownPath(context.graph, path, false)}${note}`,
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
    variant: null,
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
  if (node?.kind === 'dep') {
    return depDetails(node);
  }
  const path = node?.path ?? '';
  return {
    kind: 'dir',
    variant: null,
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
    badge: folderBadgeOf(context.layer, item.key) ?? unknownCallBadge(context, item.key),
    ...itemFlags(context, item.key),
  };
}
