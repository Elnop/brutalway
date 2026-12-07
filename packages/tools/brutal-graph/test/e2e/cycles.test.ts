import assert from 'node:assert/strict';
import { rm } from 'node:fs/promises';
import { after, afterEach, before, describe, it } from 'node:test';
import { chromium } from 'playwright';
import type { Browser, BrowserContext, Page } from 'playwright';
import { writeCalmRepo, writeCyclicRepo } from '#test/support/lib/cycleRepos.ts';
import { openSettings } from '#test/support/lib/openSettings.ts';
import { openView } from '#test/support/lib/openView.ts';
import { pageHash } from '#test/support/lib/pageHash.ts';
import { startCli } from '#test/support/lib/startCli.ts';
import { waitForHash } from '#test/support/lib/waitForHash.ts';

type RunningCli = Awaited<ReturnType<typeof startCli>>;

const CYCLES_FRAGMENT = '#simple?layer=cycles';

let cyclic: RunningCli | null = null;
let calm: RunningCli | null = null;
const repos: string[] = [];
let browser: Browser | null = null;
let contexts: BrowserContext[] = [];

function urlOf(cli: RunningCli | null): string {
  assert.ok(cli !== null);
  return cli.url;
}

async function newPage(width = 1400, height = 900): Promise<Page> {
  assert.ok(browser !== null);
  const context = await browser.newContext({ viewport: { width, height } });
  contexts.push(context);
  return context.newPage();
}

async function startOn(repo: string): Promise<RunningCli> {
  repos.push(repo);
  return startCli([repo, '--no-open', '--port', '0']);
}

function figure(page: Page): ReturnType<Page['locator']> {
  return page.locator('.bg-figure-action');
}

async function nodeLabels(page: Page): Promise<string[]> {
  return page.locator('.bg-node .bg-node-label').allTextContents();
}

before(async () => {
  cyclic = await startOn(await writeCyclicRepo());
  calm = await startOn(await writeCalmRepo());
  browser = await chromium.launch();
});

afterEach(async () => {
  await Promise.all(contexts.map((context) => context.close()));
  contexts = [];
});

after(async () => {
  await browser?.close();
  await cyclic?.stop();
  await calm?.stop();
  await Promise.all(repos.map((repo) => rm(repo, { recursive: true, force: true })));
});

describe('brutal-graph cycles layer', () => {
  it('opens the simple view with the layer on from the Santé card', async () => {
    const page = await newPage();
    await page.goto(urlOf(cyclic));
    await page.locator('.bg-card').filter({ hasText: 'Santé' }).click();
    await page.locator('.bg-box').first().waitFor();
    assert.match(pageHash(page), /^#simple\?layer=cycles/u);
    assert.equal(await figure(page).textContent(), 'Cycles 2');
    assert.ok((await page.locator('.bg-edge-cycle').count()) >= 4);
    assert.match(
      (await page.getByRole('group', { name: 'Légende' }).textContent()) ?? '',
      /cycle/u,
    );
  });

  it('selects the successive cycles from the header count and wraps around', async () => {
    const page = await newPage();
    await openView(page, urlOf(cyclic), CYCLES_FRAGMENT);
    for (const expected of ['a/x.ts', 'b/p.ts', 'a/x.ts']) {
      await figure(page).click();
      await waitForHash(page, (hash) => hash.includes(`sel=${expected}`));
      const label = page.locator('.bg-node.bg-selected .bg-node-label');
      await label.waitFor();
      assert.equal(await label.textContent(), expected.split('/')[1]);
    }
  });

  it('badges a collapsed folder with its cycle edges', async () => {
    const page = await newPage();
    await openView(page, urlOf(cyclic), `${CYCLES_FRAGMENT}&shut=a`);
    const folder = page.locator('.bg-node-dir').filter({ hasText: 'a' }).first();
    assert.equal(await folder.locator('.bg-badge-cycle').textContent(), '↻ 2');
  });

  it('lists the cycle files in the details of a file and selects one on click', async () => {
    const page = await newPage();
    await openView(page, urlOf(cyclic), `${CYCLES_FRAGMENT}&sel=a/x.ts`);
    await page.getByRole('button', { name: 'Afficher les détails' }).click();
    const details = page.getByRole('complementary', { name: 'Détails' });
    await details.getByRole('button', { name: 'a/y.ts' }).first().waitFor();
    await details.getByRole('button', { name: 'a/y.ts' }).last().click();
    await waitForHash(page, (hash) => hash.includes('sel=a/y.ts'));
  });

  it('shows only the files in a cycle, then restores the plain view', async () => {
    const page = await newPage();
    await openView(page, urlOf(cyclic));
    const plain = await nodeLabels(page);
    await page.goto(`${urlOf(cyclic)}${CYCLES_FRAGMENT}`);
    await page.locator('.bg-box').first().waitFor();
    await openSettings(page);
    await page.getByRole('checkbox', { name: 'Seulement les fichiers en cycle' }).check();
    await waitForHash(page, (hash) => hash.includes('cycles.only=1'));
    const only = await nodeLabels(page);
    assert.ok(only.length > 0 && only.length < plain.length);
    assert.equal(only.includes('z.ts'), false);
    assert.equal(only.includes('x.ts'), true);
    await page.getByRole('radio', { name: 'Aucun' }).check();
    await waitForHash(page, (hash) => hash === '#simple');
    assert.deepEqual(await nodeLabels(page), plain);
    assert.equal(await figure(page).count(), 0);
    assert.equal(await page.locator('.bg-edge-cycle').count(), 0);
  });

  it('shows neither count, legend entry nor cycle edge without cycles', async () => {
    const page = await newPage();
    await openView(page, urlOf(calm), CYCLES_FRAGMENT);
    assert.equal(await page.locator('.bg-figure').count(), 0);
    assert.equal(await page.locator('.bg-edge-cycle').count(), 0);
    assert.doesNotMatch(
      (await page.getByRole('group', { name: 'Légende' }).textContent()) ?? '',
      /cycle/u,
    );
  });

  it('keeps every file with the only-in-cycle option on a repository without cycles', async () => {
    const page = await newPage();
    await openView(page, urlOf(calm));
    const plain = await nodeLabels(page);
    await page.goto(`${urlOf(calm)}${CYCLES_FRAGMENT}&cycles.only=1`);
    await page.locator('.bg-box').first().waitFor();
    assert.deepEqual(await nodeLabels(page), plain);
  });

  it('reaches the layer picker and uses it on a narrow screen', async () => {
    const page = await newPage(390, 800);
    await openView(page, urlOf(cyclic));
    await openSettings(page);
    const picker = page.getByRole('radiogroup', { name: 'Calque' });
    await picker.waitFor();
    await picker.getByRole('radio', { name: 'Cycles' }).check();
    await waitForHash(page, (hash) => hash.includes('layer=cycles'));
    await figure(page).waitFor();
    const overflow = await page.evaluate(
      'document.documentElement.scrollWidth > document.documentElement.clientWidth',
    );
    assert.equal(overflow, false);
  });
});
