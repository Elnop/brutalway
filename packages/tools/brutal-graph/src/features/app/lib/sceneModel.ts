import type { SceneContext, SceneInput, SceneModel } from '#src/features/app/AppTypes.ts';
import { edgeLines } from '#src/features/app/lib/edgeLines.ts';
import { fileDegrees } from '#src/features/app/lib/fileDegrees.ts';
import { heldKeys } from '#src/features/app/lib/heldKeys.ts';
import { unknownCallers } from '#src/features/app/lib/unknownCallers.ts';
import { searchMatches } from '#src/features/app/lib/searchMatches.ts';
import { sceneBox } from '#src/features/app/lib/sceneBox.ts';
import { sceneCarets } from '#src/features/app/lib/sceneCarets.ts';
import { sceneNode } from '#src/features/app/lib/sceneNode.ts';

export function sceneModel(input: SceneInput): SceneModel {
  const context: SceneContext = {
    ...input,
    held: heldKeys(input.scene, input.focus),
    matched: searchMatches(input.graph, input.structure, input.query),
    degrees: fileDegrees(input.graph),
    unknownCallers: unknownCallers(input.structure),
  };
  const { items, width, height } = input.scene;
  return {
    width,
    height,
    boxes: items.filter((item) => item.open).map((item) => sceneBox(context, item)),
    nodes: items.filter((item) => !item.open).map((item) => sceneNode(context, item)),
    carets: items.flatMap((item) => sceneCarets(context, item)),
    ...edgeLines(context),
  };
}
