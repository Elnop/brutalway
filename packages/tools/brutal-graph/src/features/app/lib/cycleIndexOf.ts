export function cycleIndexOf(cycles: number[][], anchor: number | null): number {
  const index = anchor === null ? -1 : cycles.findIndex((cycle) => cycle.includes(anchor));
  return Math.max(index, 0);
}
