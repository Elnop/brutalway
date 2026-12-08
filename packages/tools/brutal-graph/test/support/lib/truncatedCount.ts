import type { Locator } from 'playwright';

export function truncatedCount(elements: Locator): Promise<number> {
  return elements.evaluateAll(
    (all) =>
      all.filter(
        (element) =>
          element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight,
      ).length,
  );
}
