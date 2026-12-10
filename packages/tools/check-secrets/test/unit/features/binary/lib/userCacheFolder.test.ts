import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { userCacheFolder } from '#src/features/binary/lib/userCacheFolder.ts';

describe('userCacheFolder', () => {
  it('uses XDG_CACHE_HOME on Linux, else ~/.cache', () => {
    assert.equal(
      userCacheFolder('linux', { XDG_CACHE_HOME: '/xdg' }, '/home/a'),
      '/xdg/brutalway/check-secrets',
    );
    assert.equal(userCacheFolder('linux', {}, '/home/a'), '/home/a/.cache/brutalway/check-secrets');
    assert.equal(
      userCacheFolder('linux', { XDG_CACHE_HOME: '' }, '/home/a'),
      '/home/a/.cache/brutalway/check-secrets',
    );
  });

  it('ignores a relative XDG_CACHE_HOME', () => {
    assert.equal(
      userCacheFolder('linux', { XDG_CACHE_HOME: 'relative/cache' }, '/home/a'),
      '/home/a/.cache/brutalway/check-secrets',
    );
  });

  it('uses ~/Library/Caches on macOS', () => {
    assert.equal(
      userCacheFolder('darwin', { XDG_CACHE_HOME: '/xdg' }, '/Users/a'),
      '/Users/a/Library/Caches/brutalway/check-secrets',
    );
  });

  it('uses LOCALAPPDATA on Windows, else the home AppData\\Local', () => {
    assert.equal(
      userCacheFolder('win32', { LOCALAPPDATA: 'C:\\Users\\a\\AppData\\Local' }, 'C:\\Users\\a'),
      'C:\\Users\\a\\AppData\\Local\\brutalway\\check-secrets',
    );
    assert.equal(
      userCacheFolder('win32', {}, 'C:\\Users\\a'),
      'C:\\Users\\a\\AppData\\Local\\brutalway\\check-secrets',
    );
  });
});
