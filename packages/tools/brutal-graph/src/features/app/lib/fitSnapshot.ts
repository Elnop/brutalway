import type { FitSnapshot } from '#src/features/app/AppTypes.ts';
import { fitInsets } from '#src/features/app/lib/fitInsets.ts';

type Measured = { offsetWidth: number; offsetHeight: number } | null;

type FitElements = { viewport: Measured; overlay: Measured };

export function fitSnapshot(key: string, elements: FitElements, floating: boolean): FitSnapshot {
  const { viewport, overlay } = elements;
  return {
    key,
    size: { w: viewport?.offsetWidth ?? 0, h: viewport?.offsetHeight ?? 0 },
    insets: fitInsets(overlay?.offsetHeight ?? 0, floating),
  };
}
