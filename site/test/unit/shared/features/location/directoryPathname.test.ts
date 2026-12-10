import { describe, expect, it } from 'vitest';
import { directoryPathname } from '@/shared/features/location/directoryPathname.ts';

describe('directoryPathname', () => {
  it('turns a trailing index.html into its directory', () => {
    expect(directoryPathname('/index.html')).toBe('/');
    expect(directoryPathname('/graph/index.html')).toBe('/graph/');
    expect(directoryPathname('/docs/brutalway/README/index.html')).toBe('/docs/brutalway/README/');
  });

  it('leaves other paths alone', () => {
    expect(directoryPathname('/')).toBe('/');
    expect(directoryPathname('/graph/')).toBe('/graph/');
    expect(directoryPathname('/docs/myindex.html')).toBe('/docs/myindex.html');
  });
});
