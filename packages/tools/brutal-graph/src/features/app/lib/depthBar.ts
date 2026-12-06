import type { Depth, DepthBar, DepthChoice, Focus } from '#src/features/app/AppTypes.ts';

const DEPTHS: Depth[] = [1, 2, 3, 'all'];

function choiceOf(depth: Depth, deepest: number, current: Depth): DepthChoice {
  const pressed = depth === current;
  if (depth === 'all') {
    return {
      depth,
      label: `Tout (${deepest})`,
      title: 'Toute la chaîne, dans les deux sens',
      pressed,
    };
  }
  return { depth, label: String(depth), title: `${depth} niveau(x) de chaque côté`, pressed };
}

export function depthBar(focus: Focus, current: Depth): DepthBar {
  const deepest = Math.max(focus.forward, focus.backward);
  return {
    choices: DEPTHS.map((depth) => choiceOf(depth, deepest, current)),
    text: `↓ ${focus.forward} niv. · ↑ ${focus.backward} niv.`,
  };
}
