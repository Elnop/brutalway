import { vi } from 'vitest';
const { doMock } = vi;
doMock('expo-haptics', () => ({}));
function other(doMock: (name: string) => void) {
  doMock('@/a/b');
}
function keep(vi: unknown) {
  return vi;
}
export { keep, other };
