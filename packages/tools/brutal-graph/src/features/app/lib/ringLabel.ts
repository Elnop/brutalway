import type { RingLabel } from '#src/features/app/AppTypes.ts';

export function ringLabel(path: string): RingLabel {
  const cut = path.lastIndexOf('/');
  return { name: path.slice(cut + 1), folder: cut === -1 ? null : path.slice(0, cut) };
}
