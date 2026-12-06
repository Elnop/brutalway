import { AxeBuilder } from '@axe-core/playwright';
import { test as base, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

export const test = base.extend<{ pageErrors: string[]; cspViolations: string[] }>({
  pageErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await use(errors);
      expect(errors, 'the page threw while the test ran').toStrictEqual([]);
    },
    { auto: true },
  ],
  cspViolations: [
    async ({ page }, use) => {
      const violations: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error' && message.text().includes('Content Security Policy')) {
          violations.push(message.text());
        }
      });
      await use(violations);
      expect(
        violations,
        'the page broke its Content Security Policy while the test ran',
      ).toStrictEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

const NO_MOTION_RULE = '* { transition: none !important; animation: none !important; }';

const STOP_MOTION = `(() => {
  const sheet = new CSSStyleSheet();
  sheet.replaceSync('${NO_MOTION_RULE}');
  document.adoptedStyleSheets.push(sheet);
})()`;

export async function axeViolations(page: Page): Promise<string[]> {
  await page.evaluate(STOP_MOTION);
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations.map(
    (violation) =>
      `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`,
  );
}
