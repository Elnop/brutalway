import assert from 'node:assert/strict';
import { basename } from 'node:path';
import { rm } from 'node:fs/promises';
import { after, afterEach, before, describe, it } from 'node:test';
import { chromium } from 'playwright';
import type { Browser, BrowserContext, Page } from 'playwright';
import { writeBareRepo } from '#test/support/lib/cycleRepos.ts';
import { downloadDrawingExport, openExportMenu } from '#test/support/lib/exportOnPage.ts';
import { historyLength } from '#test/support/lib/historyLength.ts';
import { openFocusView } from '#test/support/lib/openFocusView.ts';
import { outsideDrawing } from '#test/support/lib/outsideDrawing.ts';
import { pageHash } from '#test/support/lib/pageHash.ts';
import { hasPngSignature } from '#test/support/lib/pngDimensions.ts';
import { parseSvgInPage } from '#test/support/lib/parseSvgInPage.ts';
import { startCli } from '#test/support/lib/startCli.ts';
import { waitForHash } from '#test/support/lib/waitForHash.ts';
import { writeFocusRepo } from '#test/support/lib/writeFocusRepo.ts';

type RunningCli = Awaited<ReturnType<typeof startCli>>;

const HOT_LEGEND_LABEL = 'nombre de fichiers (épaisseur)';
const HOT_PARTS = '.bg-hot-rect, .bg-hot-name, .bg-hot-sub, .bg-hot-caption, .bg-hot-title';

let focus: RunningCli | null = null;
let bare: RunningCli | null = null;
let focusRepo = '';
let bareRepo = '';
let browser: Browser | null = null;
let contexts: BrowserContext[] = [];

function urlOf(cli: RunningCli | null): string {
  assert.ok(cli !== null);
  return cli.url;
}

async function newPage(width = 1440, height = 900): Promise<Page> {
  assert.ok(browser !== null);
  const context = await browser.newContext({ viewport: { width, height } });
  contexts.push(context);
  return context.newPage();
}

async function centreName(page: Page): Promise<string> {
  return (await page.locator('.bg-hot-centre .bg-hot-name').textContent()) ?? '';
}

async function position(page: Page): Promise<string> {
  return (await page.locator('.bg-find-nav-position').textContent()) ?? '';
}

before(async () => {
  focusRepo = await writeFocusRepo();
  bareRepo = await writeBareRepo();
  focus = await startCli([focusRepo, '--no-open', '--port', '0']);
  bare = await startCli([bareRepo, '--no-open', '--port', '0']);
  browser = await chromium.launch();
});

afterEach(async () => {
  await Promise.all(contexts.map((context) => context.close()));
  contexts = [];
});

after(async () => {
  await browser?.close();
  await focus?.stop();
  await bare?.stop();
  await rm(focusRepo, { recursive: true, force: true });
  await rm(bareRepo, { recursive: true, force: true });
});

describe('brutal-graph hot view', () => {
  it('starts on the most imported file and ranks the others', async () => {
    const page = await newPage();
    await openFocusView(page, urlOf(focus), '#hot');
    assert.equal(await centreName(page), 'hub.ts');
    assert.match(await position(page), /^1\/\d+$/u);
    assert.equal(
      await page.locator('.bg-find-row').count(),
      Number((await position(page)).slice(2)),
    );
    assert.match((await page.locator('.bg-find-row').first().textContent()) ?? '', /hub\.ts/u);
  });

  it('shows 20 rows and adds 20 with Voir plus', async () => {
    const page = await newPage();
    await openFocusView(page, urlOf(focus), '#hot?measure=out');
    assert.equal(await page.locator('.bg-find-row').count(), 20);
    await page.getByRole('button', { name: 'Voir plus' }).click();
    await page.locator('.bg-find-row').nth(39).waitFor();
    assert.equal(await page.locator('.bg-find-row').count(), 40);
  });

  it('groups the importers into at most 8 boxes', async () => {
    const page = await newPage();
    await openFocusView(page, urlOf(focus), '#hot');
    assert.ok((await page.locator('.bg-hot-box').count()) <= 8);
    const group = page.locator('.bg-hot-group', { hasText: 'lib · 30' });
    assert.equal(await group.count(), 1);
    assert.equal(await page.locator('.bg-hot-group', { hasText: 'dont' }).count(), 0);
  });

  it('opens a group in place, closes it and survives reload', async () => {
    const page = await newPage();
    await openFocusView(page, urlOf(focus), '#hot');
    await page.getByRole('button', { name: 'Ouvrir lib' }).click();
    await waitForHash(page, (hash) => hash.includes('by=lib'));
    await page.getByRole('button', { name: 'Fermer lib' }).waitFor();
    assert.equal(await page.locator('.bg-hot-frame .bg-hot-file').count(), 7);
    await page.reload();
    await page.getByRole('button', { name: 'Fermer lib' }).waitFor();
    await page.getByRole('button', { name: 'Fermer lib' }).click();
    await waitForHash(page, (hash) => !hash.includes('by='));
    assert.equal(await page.locator('.bg-hot-frame').count(), 0);
  });

  it('lists what the file imports on the left with the Importe measure', async () => {
    const page = await newPage();
    await openFocusView(page, urlOf(focus), '#hot');
    await page.getByRole('radio', { name: 'Importe', exact: true }).check();
    await waitForHash(page, (hash) => hash.includes('measure=out'));
    const imported = page.locator('.bg-hot-file[aria-label="hub/hub.ts"]');
    await imported.waitFor();
    const left = (await imported.boundingBox())?.x ?? Number.POSITIVE_INFINITY;
    const centre = (await page.locator('.bg-hot-centre').boundingBox())?.x ?? 0;
    assert.ok(left < centre);
  });

  it('steps to the next file with the arrows and back', async () => {
    const page = await newPage();
    await openFocusView(page, urlOf(focus), '#hot');
    await page.keyboard.press('ArrowRight');
    await waitForHash(page, (hash) => hash.includes('f='));
    assert.match(await position(page), /^2\//u);
    await page.keyboard.press('ArrowLeft');
    await waitForHash(page, (hash) => !hash.includes('f='));
    assert.equal(await centreName(page), 'hub.ts');
  });

  it('adds no entry for groups or for a measure that keeps the centre', async () => {
    const page = await newPage();
    await openFocusView(page, urlOf(focus), '#hot');
    const initial = await historyLength(page);
    await page.getByRole('button', { name: 'Ouvrir lib' }).click();
    await waitForHash(page, (hash) => hash.includes('by=lib'));
    await page.getByRole('radio', { name: 'Les deux', exact: true }).check();
    await waitForHash(page, (hash) => hash.includes('measure=both'));
    assert.equal(await historyLength(page), initial);
    await page.getByRole('radio', { name: 'Importé par', exact: true }).check();
    await waitForHash(page, (hash) => !hash.includes('measure='));
    await page.locator('.bg-find-nav-position').click();
    await page.keyboard.press('ArrowRight');
    await waitForHash(page, (hash) => hash.includes('f='));
    const stepped = await historyLength(page);
    assert.equal(stepped, initial + 1);
    await page.goBack();
    await waitForHash(page, (hash) => !hash.includes('f='));
    assert.equal(await centreName(page), 'hub.ts');
    assert.equal(await historyLength(page), stepped);
  });

  it('keeps the selection when Escape closes the export menu', async () => {
    const page = await newPage();
    await openFocusView(page, urlOf(focus), '#hot?sel=main.ts');
    await openExportMenu(page);
    await page.keyboard.press('Escape');
    await page.getByRole('group', { name: 'Exporter' }).waitFor({ state: 'detached' });
    await assert.rejects(
      page.waitForURL((url) => !url.hash.includes('sel=main.ts'), { timeout: 500 }),
    );
    assert.ok(pageHash(page).includes('sel=main.ts'));
  });

  it('draws a link of type imports with a solid edge and a dashed box', async () => {
    const page = await newPage();
    await openFocusView(page, urlOf(focus), '#hot?f=core/a.ts');
    assert.equal(await page.locator('.bg-hot-file .bg-hot-type').count(), 1);
    assert.equal(await page.locator('.bg-hot-edge.bg-hot-type').count(), 0);
  });

  it('selects a file box and shows its details', async () => {
    const page = await newPage();
    await openFocusView(page, urlOf(focus), '#hot');
    await page.locator('.bg-hot-file[aria-label="main.ts"]').click();
    await waitForHash(page, (hash) => hash.includes('sel=main.ts'));
    await page.getByRole('complementary', { name: 'Détails' }).waitFor();
    assert.equal(await page.locator('.bg-hot-file .bg-hot-held').count(), 1);
    await page.keyboard.press('Escape');
    await waitForHash(page, (hash) => !hash.includes('sel='));
  });

  it('keeps the group of a selected neighbour highlighted', async () => {
    const page = await newPage();
    await openFocusView(page, urlOf(focus), '#hot?sel=lib/l01.ts');
    const group = page.locator('.bg-hot-group', { hasText: 'lib · 30' });
    assert.equal(await group.locator('.bg-hot-held').count(), 1);
    await page.getByRole('complementary', { name: 'Détails' }).waitFor();
  });

  it('opens the folder view on the file', async () => {
    const page = await newPage();
    await openFocusView(page, urlOf(focus), '#hot');
    await page.getByRole('button', { name: "Voir dans l'arborescence" }).click();
    await waitForHash(page, (hash) => hash.startsWith('#simple'));
    assert.equal(pageHash(page), '#simple?sel=hub/hub.ts&layer=hot');
  });

  it('exports the drawing as a clean SVG named after the file', async () => {
    const page = await newPage();
    await openFocusView(page, urlOf(focus), '#hot');
    const { name, bytes } = await downloadDrawingExport(page, 'SVG');
    assert.equal(name, `${basename(focusRepo)}-hot-hub.svg`);
    const svg = bytes.toString('utf8');
    const parsed = await parseSvgInPage(page, svg);
    assert.equal(parsed.valid, true);
    assert.ok(parsed.texts.includes('hub.ts'));
    assert.ok(parsed.texts.includes('lib · 30'));
    assert.ok(parsed.texts.includes(HOT_LEGEND_LABEL));
    assert.doesNotMatch(svg, /\sclass=|\sstyle=|<tspan|<desc\b/u);
    assert.equal(svg.match(/<title\b/gu)?.length, 1);
  });

  it('exports the drawing as a PNG', async () => {
    const page = await newPage();
    await openFocusView(page, urlOf(focus), '#hot');
    const { name, bytes } = await downloadDrawingExport(page, 'PNG');
    assert.equal(name, `${basename(focusRepo)}-hot-hub.png`);
    assert.equal(hasPngSignature(bytes), true);
  });

  for (const [width, height] of [
    [1440, 900],
    [1000, 700],
  ] as const) {
    it(`keeps every box and label inside the drawing area at ${width}x${height}`, async () => {
      const page = await newPage(width, height);
      await openFocusView(page, urlOf(focus), '#hot');
      assert.deepEqual(await outsideDrawing(page, HOT_PARTS), []);
    });
  }

  it('swaps the list for a select under 900 px', async () => {
    const page = await newPage(700, 900);
    await openFocusView(page, urlOf(focus), '#hot');
    assert.equal(await page.locator('.bg-find-list').isVisible(), false);
    const select = page.getByRole('combobox', { name: 'Choisir un fichier' });
    assert.equal(await select.isVisible(), true);
    await select.selectOption({ index: 1 });
    await waitForHash(page, (hash) => hash.includes('f='));
    assert.equal(await page.getByRole('radiogroup', { name: 'Mesure' }).isVisible(), true);
  });

  it('reaches every row from the select under 900 px', async () => {
    const page = await newPage(800, 900);
    await openFocusView(page, urlOf(focus), '#hot?measure=out');
    const select = page.getByRole('combobox', { name: 'Choisir un fichier' });
    assert.ok((await select.locator('option').count()) > 21);
    await select.selectOption({ index: 25 });
    await waitForHash(page, (hash) => hash.includes('f='));
  });

  it('keeps the drawing at its natural size and scrolls on a small screen', async () => {
    const page = await newPage(500, 900);
    await openFocusView(page, urlOf(focus), '#hot');
    const viewBox = (await page.locator('.bg-drawing svg').getAttribute('viewBox')) ?? '';
    const natural = Number(viewBox.split(' ')[2]);
    const width = (await page.locator('.bg-drawing svg').boundingBox())?.width ?? 0;
    assert.ok(width >= natural - 1);
    assert.ok(
      await page.locator('.bg-drawing').evaluate((area) => area.scrollWidth > area.clientWidth),
    );
  });

  it('says there is no import in a repo without one', async () => {
    const page = await newPage(700, 900);
    await page.goto(`${urlOf(bare)}#hot`);
    await page.getByRole('heading', { name: 'Aucun import' }).waitFor();
    assert.equal(await page.getByRole('group', { name: 'Exporter' }).count(), 0);
    assert.equal(await page.getByRole('button', { name: 'Exporter' }).count(), 0);
    assert.equal(await page.locator('.bg-drawing').count(), 0);
    assert.equal(await page.locator('.bg-find-row').count(), 0);
  });
});
