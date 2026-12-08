import assert from 'node:assert/strict';
import { basename } from 'node:path';
import { rm } from 'node:fs/promises';
import { after, afterEach, before, describe, it } from 'node:test';
import { chromium } from 'playwright';
import type { Browser, BrowserContext, Page } from 'playwright';
import { writeCalmRepo } from '#test/support/lib/cycleRepos.ts';
import { downloadDrawingExport, openExportMenu } from '#test/support/lib/exportOnPage.ts';
import { writeFocusRepo } from '#test/support/lib/writeFocusRepo.ts';
import { historyLength } from '#test/support/lib/historyLength.ts';
import { openFocusView } from '#test/support/lib/openFocusView.ts';
import { outsideDrawing } from '#test/support/lib/outsideDrawing.ts';
import { pageHash } from '#test/support/lib/pageHash.ts';
import { hasPngSignature } from '#test/support/lib/pngDimensions.ts';
import { parseSvgInPage } from '#test/support/lib/parseSvgInPage.ts';
import { truncatedCount } from '#test/support/lib/truncatedCount.ts';
import { startCli } from '#test/support/lib/startCli.ts';
import { waitForHash } from '#test/support/lib/waitForHash.ts';

type RunningCli = Awaited<ReturnType<typeof startCli>>;

let focus: RunningCli | null = null;
let calm: RunningCli | null = null;
let focusRepo = '';
let calmRepo = '';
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

async function position(page: Page): Promise<string> {
  return (await page.locator('.bg-find-nav-position').textContent()) ?? '';
}

async function waitForPosition(page: Page, expected: string): Promise<void> {
  await page.locator('.bg-find-nav-position', { hasText: expected }).waitFor();
}

before(async () => {
  focusRepo = await writeFocusRepo();
  calmRepo = await writeCalmRepo();
  focus = await startCli([focusRepo, '--no-open', '--port', '0']);
  calm = await startCli([calmRepo, '--no-open', '--port', '0']);
  browser = await chromium.launch();
});

afterEach(async () => {
  await Promise.all(contexts.map((context) => context.close()));
  contexts = [];
});

after(async () => {
  await browser?.close();
  await focus?.stop();
  await calm?.stop();
  await rm(focusRepo, { recursive: true, force: true });
  await rm(calmRepo, { recursive: true, force: true });
});

describe('brutal-graph cycles view', () => {
  it('lists the cycles and draws the first as a ring', async () => {
    const page = await newPage();
    await openFocusView(page, urlOf(focus), '#cycles');
    assert.equal(await page.locator('.bg-find-row').count(), 2);
    assert.match((await page.locator('.bg-find-row').first().textContent()) ?? '', /3/u);
    assert.equal(await position(page), '1/2');
    assert.equal(await page.locator('.bg-drawing [data-file]').count(), 3);
    assert.equal(await page.locator('.bg-drawing .bg-ring-dashed').count(), 1);
    assert.equal(await page.locator('.bg-drawing .bg-ring-label').textContent(), 'type');
    assert.equal(await page.locator('.bg-drawing polygon').count(), 3);
  });

  it('shows each cycle label in full, however long the file names are', async () => {
    const page = await newPage();
    await openFocusView(page, urlOf(focus), '#cycles');
    const labels = page.locator('.bg-find-label');
    assert.ok((await labels.count()) >= 2);
    assert.equal(await truncatedCount(labels), 0);
    assert.ok(
      (await labels.allTextContents()).some((text) => text.includes('WidgetPresenterContract')),
    );
  });

  it('steps with the arrows, keeps the link and survives reload', async () => {
    const page = await newPage();
    await openFocusView(page, urlOf(focus), '#cycles');
    await page.keyboard.press('ArrowRight');
    await waitForPosition(page, '2/2');
    await waitForHash(page, (hash) => hash.includes('c='));
    const linked = pageHash(page);
    await page.keyboard.press('ArrowLeft');
    await waitForPosition(page, '1/2');
    assert.equal(pageHash(page).includes('c='), false);
    await page.goto(`${urlOf(focus)}${linked}`);
    await page.locator('.bg-drawing svg').waitFor();
    assert.equal(await position(page), '2/2');
    await page.reload();
    await page.locator('.bg-drawing svg').waitFor();
    assert.equal(await position(page), '2/2');
  });

  it('goes back and forward in history without adding entries', async () => {
    const page = await newPage();
    await openFocusView(page, urlOf(focus), '#cycles');
    await page.keyboard.press('ArrowRight');
    await waitForPosition(page, '2/2');
    const length = await historyLength(page);
    await page.goBack();
    await waitForPosition(page, '1/2');
    assert.equal(await historyLength(page), length);
    await page.goForward();
    await waitForPosition(page, '2/2');
    assert.equal(await historyLength(page), length);
  });

  it('selects a file, shows its details and clears with Escape', async () => {
    const page = await newPage();
    await openFocusView(page, urlOf(focus), '#cycles');
    const node = page.locator('.bg-drawing [data-file]').first();
    const path = await node.getAttribute('aria-label');
    await node.locator('circle').click();
    await waitForHash(page, (hash) => hash.includes('sel='));
    const details = page.getByRole('complementary', { name: 'Détails' });
    await details.waitFor();
    assert.match((await details.textContent()) ?? '', new RegExp(path ?? '', 'u'));
    await page.keyboard.press('Escape');
    await details.waitFor({ state: 'detached' });
    assert.equal(pageHash(page).includes('sel='), false);
  });

  it('opens the first member of the cycle in the folder view', async () => {
    const page = await newPage();
    await openFocusView(page, urlOf(focus), '#cycles');
    await page.getByRole('button', { name: "Voir dans l'arborescence" }).click();
    await waitForHash(page, (hash) => hash.startsWith('#simple'));
    assert.equal(pageHash(page), '#simple?sel=core/a.ts&layer=cycles');
    await page.locator('.bg-node.bg-selected').first().waitFor();
    assert.match(
      (await page.locator('.bg-node.bg-selected').first().textContent()) ?? '',
      /a\.ts/u,
    );
  });

  it('offers the cycle that closes through a test and shows it on request', async () => {
    const page = await newPage();
    await openFocusView(page, urlOf(focus), '#cycles');
    const link = page.getByRole('button', { name: '+1 avec les tests' });
    await link.waitFor();
    await link.click();
    await waitForHash(page, (hash) => hash.includes('tests=1'));
    await page.locator('.bg-find-row').nth(2).waitFor();
    assert.equal(await page.locator('.bg-find-row').count(), 3);
  });

  it('exports the ring as an SVG without framing choice', async () => {
    const page = await newPage();
    await openFocusView(page, urlOf(focus), '#cycles');
    await openExportMenu(page);
    assert.equal(await page.getByRole('radiogroup', { name: 'Cadrage' }).count(), 0);
    const { name, bytes } = await downloadDrawingExport(page, 'SVG');
    assert.equal(name, `${basename(focusRepo)}-cycles-1.svg`);
    const svg = bytes.toString('utf8');
    const parsed = await parseSvgInPage(page, svg);
    assert.equal(parsed.valid, true);
    assert.ok(['a.ts', 'b.ts', 'c.ts'].every((file) => parsed.texts.includes(file)));
    assert.doesNotMatch(svg, /\sclass=|\sstyle=/u);
  });

  it('exports the ring as a PNG', async () => {
    const page = await newPage();
    await openFocusView(page, urlOf(focus), '#cycles');
    const { name, bytes } = await downloadDrawingExport(page, 'PNG');
    assert.equal(name, `${basename(focusRepo)}-cycles-1.png`);
    assert.equal(hasPngSignature(bytes), true);
  });

  it('swaps the list for a select under 900 px', async () => {
    const page = await newPage(700, 900);
    await openFocusView(page, urlOf(focus), '#cycles');
    assert.equal(await page.locator('.bg-find-list').isVisible(), false);
    const select = page.getByRole('combobox', { name: 'Choisir un cycle' });
    assert.equal(await select.isVisible(), true);
    await select.selectOption({ index: 1 });
    await waitForPosition(page, '2/2');
  });

  for (const [width, height] of [
    [1440, 900],
    [1000, 700],
  ] as const) {
    it(`keeps every node and label inside the drawing area at ${width}x${height}`, async () => {
      const page = await newPage(width, height);
      await openFocusView(page, urlOf(focus), '#cycles');
      assert.deepEqual(await outsideDrawing(page), []);
      await page.keyboard.press('ArrowRight');
      await waitForPosition(page, '2/2');
      assert.deepEqual(await outsideDrawing(page), []);
    });
  }

  it('says there is no cycle in a repo without one', async () => {
    const page = await newPage();
    await page.goto(`${urlOf(calm)}#cycles`);
    await page.getByRole('heading', { name: 'Aucun cycle' }).waitFor();
    assert.equal(await page.getByRole('group', { name: 'Exporter' }).count(), 0);
    assert.equal(await page.getByRole('button', { name: 'Exporter' }).count(), 0);
    assert.equal(await page.locator('.bg-drawing').count(), 0);
  });
});
