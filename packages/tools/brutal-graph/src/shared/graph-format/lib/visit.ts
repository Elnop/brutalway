import { finishComponent } from '#src/shared/graph-format/lib/finishComponent.ts';
import type { SccFrame, SccWalk } from '#src/shared/graph-format/GraphTypes.ts';

function lowerLow(walk: SccWalk, node: number, value: number | undefined): void {
  walk.low[node] = Math.min(walk.low[node] ?? 0, value ?? 0);
}

function enter(node: number, walk: SccWalk, calls: SccFrame[]): void {
  walk.order[node] = walk.counter;
  walk.low[node] = walk.counter;
  walk.counter += 1;
  walk.stack.push(node);
  walk.onStack[node] = true;
  calls.push({ node, next: 0 });
}

function leave(frame: SccFrame, walk: SccWalk, calls: SccFrame[]): void {
  calls.pop();
  finishComponent(frame.node, walk);
  const parent = calls.at(-1);
  if (parent !== undefined) {
    lowerLow(walk, parent.node, walk.low[frame.node]);
  }
}

function step(frame: SccFrame, successors: number[][], walk: SccWalk, calls: SccFrame[]): void {
  const target = successors[frame.node]?.[frame.next];
  if (target === undefined) {
    leave(frame, walk, calls);
    return;
  }
  frame.next += 1;
  if (walk.order[target] === -1) {
    enter(target, walk, calls);
  } else if (walk.onStack[target]) {
    lowerLow(walk, frame.node, walk.order[target]);
  }
}

export function visit(root: number, successors: number[][], walk: SccWalk): void {
  const calls: SccFrame[] = [];
  enter(root, walk, calls);
  let frame = calls.at(-1);
  while (frame !== undefined) {
    step(frame, successors, walk, calls);
    frame = calls.at(-1);
  }
}
