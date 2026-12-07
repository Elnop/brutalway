import assert from 'node:assert/strict';
import type { Page } from 'playwright';
import { pageHash } from '#test/support/lib/pageHash.ts';

export async function waitForHash(page: Page, accepts: (hash: string) => boolean): Promise<void> {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (accepts(pageHash(page))) {
      return;
    }
    await page.waitForTimeout(50);
  }
  assert.fail(`hash never matched, last: ${pageHash(page)}`);
}
