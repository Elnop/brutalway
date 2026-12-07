import type { Page } from 'playwright';

export function pageHash(page: Page): string {
  return new URL(page.url()).hash;
}
