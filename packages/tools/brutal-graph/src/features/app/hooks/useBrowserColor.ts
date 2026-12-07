import { useMemo } from 'react';
import { pixelColor } from '#src/features/app/lib/pixelColor.ts';
import { plainColor } from '#src/features/app/lib/plainColor.ts';

function canvasColor(css: string): string {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (context === null) {
    return css;
  }
  context.fillStyle = css;
  context.fillRect(0, 0, 1, 1);
  return pixelColor(context.getImageData(0, 0, 1, 1).data);
}

export function useBrowserColor(): (css: string) => string {
  return useMemo(() => {
    const known = new Map<string, string>();
    return (css: string): string => {
      const cached = known.get(css);
      if (cached !== undefined) {
        return cached;
      }
      const color = plainColor(css) ?? canvasColor(css);
      known.set(css, color);
      return color;
    };
  }, []);
}
