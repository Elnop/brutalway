import type { HotMeasure, ItemKey, Structure } from '#src/features/app/AppTypes.ts';

function addTo(values: Map<ItemKey, number>, key: ItemKey, value: number): void {
  values.set(key, (values.get(key) ?? 0) + value);
}

export function hotNodeValues(
  structure: Structure,
  fileValues: number[],
  measure: HotMeasure,
): Map<ItemKey, number> {
  const values = new Map<ItemKey, number>();
  for (const [file, key] of structure.leafOf) {
    addTo(values, key, fileValues[file] ?? 0);
  }
  for (const group of structure.ext) {
    values.set(
      group.key,
      group.files.reduce((sum, file) => sum + (fileValues[file] ?? 0), 0),
    );
  }
  for (const dep of structure.deps) {
    values.set(dep.key, measure === 'out' ? 0 : dep.files.length);
  }
  return values;
}
