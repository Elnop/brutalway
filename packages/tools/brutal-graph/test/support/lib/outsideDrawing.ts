import assert from 'node:assert/strict';
import type { Page } from 'playwright';

const RING_PARTS = '.bg-ring-node, .bg-ring-name, .bg-ring-folder';

function measureOf(parts: string): string {
  return `() => {
  const area = document.querySelector('.bg-drawing').getBoundingClientRect();
  const parts = document.querySelectorAll('.bg-drawing :is(${parts})');
  const outside = (box) =>
    box.left < area.left - 1 ||
    box.right > area.right + 1 ||
    box.top < area.top - 1 ||
    box.bottom > area.bottom + 1;
  return Array.from(parts)
    .filter((part) => outside(part.getBoundingClientRect()))
    .map((part) => part.textContent || part.getAttribute('class'));
}`;
}

export async function outsideDrawing(page: Page, parts = RING_PARTS): Promise<string[]> {
  const outside: unknown = await page.evaluate(`(${measureOf(parts)})()`);
  assert.ok(Array.isArray(outside));
  return outside.map(String);
}
