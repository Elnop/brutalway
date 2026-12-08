import assert from 'node:assert/strict';
import type { Page } from 'playwright';

const PARTS = '.bg-ring-node, .bg-ring-name, .bg-ring-folder';

const MEASURE = `() => {
  const area = document.querySelector('.bg-drawing').getBoundingClientRect();
  const parts = document.querySelectorAll('.bg-drawing :is(${PARTS})');
  const outside = (box) =>
    box.left < area.left - 1 ||
    box.right > area.right + 1 ||
    box.top < area.top - 1 ||
    box.bottom > area.bottom + 1;
  return Array.from(parts)
    .filter((part) => outside(part.getBoundingClientRect()))
    .map((part) => part.textContent || part.getAttribute('class'));
}`;

export async function outsideDrawing(page: Page): Promise<string[]> {
  const outside: unknown = await page.evaluate(`(${MEASURE})()`);
  assert.ok(Array.isArray(outside));
  return outside.map(String);
}
