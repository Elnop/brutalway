const OPAQUE = 255;
const ALPHA_STEPS = 1000;

export function pixelColor(pixel: ArrayLike<number>): string {
  const [red = 0, green = 0, blue = 0, alpha = 0] = Array.from(pixel);
  if (alpha === 0) {
    return 'none';
  }
  if (alpha === OPAQUE) {
    return `rgb(${red}, ${green}, ${blue})`;
  }
  const opacity = Math.round((alpha / OPAQUE) * ALPHA_STEPS) / ALPHA_STEPS;
  return `rgba(${red}, ${green}, ${blue}, ${opacity})`;
}
