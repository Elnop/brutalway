const PRECISION = 1000;

export function hotIntensity(value: number, max: number): number {
  if (max <= 0) {
    return 0;
  }
  return Math.round((Math.log1p(value) / Math.log1p(max)) * PRECISION) / PRECISION;
}
