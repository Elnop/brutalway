export function extentOf(values: number[]): number {
  return Math.max(...values) - Math.min(...values);
}
