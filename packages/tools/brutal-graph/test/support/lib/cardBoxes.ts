import type { Page } from 'playwright';

type CardBox = { x: number; height: number };

export async function cardBoxes(page: Page): Promise<CardBox[]> {
  const cards = await page.locator('.bg-card').all();
  const boxes = await Promise.all(cards.map((card) => card.boundingBox()));
  return boxes.flatMap((box) => (box === null ? [] : [{ x: box.x, height: box.height }]));
}
