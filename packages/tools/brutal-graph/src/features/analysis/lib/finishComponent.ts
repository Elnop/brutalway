import type { Walk } from '#src/features/analysis/types/CyclesTypes.ts';

export function finishComponent(node: number, walk: Walk): void {
  if (walk.low[node] !== walk.order[node]) {
    return;
  }
  let member = walk.stack.pop();
  while (member !== undefined) {
    walk.onStack[member] = false;
    walk.component[member] = walk.componentCount;
    if (member === node) {
      break;
    }
    member = walk.stack.pop();
  }
  walk.componentCount += 1;
}
