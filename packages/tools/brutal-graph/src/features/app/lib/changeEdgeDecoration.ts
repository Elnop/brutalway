import type { ChangesModel, EdgeDecoration, VisibleEdge } from '#src/features/app/AppTypes.ts';

function addedClass(model: ChangesModel, positions: number[]): string {
  const inNewCycle = positions.some((position) => model.index.newCycleEdges.has(position));
  return inNewCycle ? 'bg-edge-added bg-edge-new-cycle' : 'bg-edge-added';
}

export function changeEdgeDecoration(
  model: ChangesModel,
  edge: VisibleEdge,
): EdgeDecoration | null {
  const positions = edge.graphEdges;
  const { index } = model;
  const deps = edge.depEdges ?? [];
  if (deps.length > 0 && deps.every((position) => index.removedDepEdges.has(position))) {
    return { className: 'bg-edge-removed' };
  }
  if (positions.some((position) => index.addedEdges.has(position))) {
    return { className: addedClass(model, positions) };
  }
  if (positions.length > 0 && positions.every((position) => index.removedEdges.has(position))) {
    return { className: 'bg-edge-removed' };
  }
  return positions.some((position) => index.newCycleEdges.has(position))
    ? { className: 'bg-edge-new-cycle' }
    : null;
}
