const PLAIN_RGB = /^rgba?\(\s*\d+,\s*\d+,\s*\d+(?:,\s*([\d.]+))?\s*\)$/u;

export function plainColor(css: string): string | null {
  const match = PLAIN_RGB.exec(css);
  if (match === null) {
    return null;
  }
  return Number.parseFloat(match[1] ?? '1') === 0 ? 'none' : css;
}
