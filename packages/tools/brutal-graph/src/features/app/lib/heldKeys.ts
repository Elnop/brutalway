import type { Focus, ItemKey, Scene } from '#src/features/app/AppTypes.ts';

export function heldKeys(scene: Scene, focus: Focus | null): ReadonlySet<ItemKey> | null {
  if (focus === null) {
    return null;
  }
  const held = new Set<ItemKey>();
  for (const key of focus.lit) {
    let current = scene.byKey.get(key);
    while (current !== undefined && !held.has(current.key)) {
      held.add(current.key);
      current = current.parent === null ? undefined : scene.byKey.get(current.parent);
    }
  }
  return held;
}
