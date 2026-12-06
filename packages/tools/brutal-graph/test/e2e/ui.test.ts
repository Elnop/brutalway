import assert from 'node:assert/strict';
import { join } from 'node:path';
import { after, before, describe, it } from 'node:test';
import { chromium } from 'playwright';
import type { Browser, Page } from 'playwright';
import { startCli } from '#test/support/lib/startCli.ts';

type RunningCli = Awaited<ReturnType<typeof startCli>>;

const FIXTURE = join('test', 'support', 'fixtures', 'monorepo');
const ROOT_BOXES = ['apps', 'libs', 'same', 'my comp'];

let cli: RunningCli | null = null;
let browser: Browser | null = null;

function boxName(page: Page, name: string) {
  return page
    .locator('.bg-box-head .bg-ellipsis')
    .filter({ hasText: new RegExp(`^${name}/$`, 'u') });
}

async function openApp(): Promise<Page> {
  assert.ok(cli !== null && browser !== null);
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  await page.goto(cli.url);
  await page.locator('.bg-box').first().waitFor();
  return page;
}

async function lastCrumb(page: Page): Promise<string> {
  return (await page.locator('.bg-trail .bg-crumb').last().textContent()) ?? '';
}

before(async () => {
  cli = await startCli([FIXTURE, '--no-open', '--port', '0']);
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
  await cli?.stop();
});

describe('brutal-graph ui', () => {
  it('shows the root folders of the fixture, each with a visible name', async () => {
    const page = await openApp();
    for (const name of ROOT_BOXES) {
      assert.ok(await boxName(page, name).isVisible(), `${name} is visible`);
    }
  });

  it('a click on main.tsx adds an orange edge and keeps the boxes', async () => {
    const page = await openApp();
    const boxes = await page.locator('.bg-box').count();
    const orange = page.locator('.bg-edge-direct');
    assert.equal(await orange.count(), 0);
    await page.locator('.bg-node').filter({ hasText: 'main.tsx' }).first().click();
    await orange.first().waitFor();
    assert.ok((await orange.count()) > 0);
    assert.equal(await page.locator('.bg-box').count(), boxes);
  });

  it('a double click on the selected libs enters it and the parent button goes back', async () => {
    const page = await openApp();
    const libs = boxName(page, 'libs');
    await libs.click();
    await page
      .locator('.bg-box-head.bg-selected')
      .filter({ has: page.locator('.bg-ellipsis', { hasText: /^libs\/$/u }) })
      .waitFor();
    await libs.dblclick();
    await page.locator('.bg-trail-up').waitFor();
    assert.equal(await lastCrumb(page), 'libs');
    await page.locator('.bg-trail-up', { hasText: '↑ Dossier parent' }).click();
    await page.locator('.bg-trail-up').waitFor({ state: 'detached' });
    assert.notEqual(await lastCrumb(page), 'libs');
    assert.ok(await boxName(page, 'apps').isVisible());
  });
});
