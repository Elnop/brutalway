import { MOBILE_MAX_WIDTH } from '#src/features/app/configs/AppConfig.ts';

export function isNarrowViewport(): boolean {
  const matchMedia: unknown = Reflect.get(globalThis, 'matchMedia');
  if (typeof matchMedia !== 'function') {
    return false;
  }
  try {
    const result: unknown = Reflect.apply(matchMedia, globalThis, [
      `(max-width: ${MOBILE_MAX_WIDTH}px)`,
    ]);
    return Reflect.get(Object(result), 'matches') === true;
  } catch {
    return false;
  }
}
