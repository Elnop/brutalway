import assert from 'node:assert/strict';
import { rm } from 'node:fs/promises';
import { join } from 'node:path';
import { after, afterEach, before, describe, it } from 'node:test';
import { chromium } from 'playwright';
import type { Browser, BrowserContext, Page } from 'playwright';
import { chooseExport, downloadExport, openExportMenu } from '#test/support/lib/exportOnPage.ts';
import { openView } from '#test/support/lib/openView.ts';
import { hasPngSignature, pngDimensions } from '#test/support/lib/pngDimensions.ts';
import { parseSvgInPage } from '#test/support/lib/parseSvgInPage.ts';
import { startCli } from '#test/support/lib/startCli.ts';
import { writeOddNamesRepo } from '#test/support/lib/writeOddNamesRepo.ts';
import { writeBigRepo } from '#test/support/lib/writeBigRepo.ts';

type RunningCli = Awaited<ReturnType<typeof startCli>>;

const FIXTURE = join('test', 'support', 'fixtures', 'monorepo');
const BIG_OPENED = Array.from({ length: 30 }, (_, index) => `open=pkg${index}`);
const BIG_FRAGMENT = `#simple?${BIG_OPENED.join('&')}`;
const SCENE_SCALE = /<g transform="translate\([^)]*\) scale\(([\d.]+)\)">/u;

let cli: RunningCli | null = null;
let bigCli: RunningCli | null = null;
let bigRepo = '';
let oddRepo = '';
let oddCli: RunningCli | null = null;
let browser: Browser | null = null;
let contexts: BrowserContext[] = [];

async function newPage(width = 1400, height = 900, url = cli?.url ?? ''): Promise<Page> {
  assert.ok(browser !== null);
  const context = await browser.newContext({ viewport: { width, height } });
  await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: url });
  contexts.push(context);
  return context.newPage();
}

function isAllowedCharacter(character: string): boolean {
  const code = character.codePointAt(0) ?? 0;
  return code >= 0x20 || code === 0x9 || code === 0xa || code === 0xd;
}

function sceneScale(bytes: Buffer): number {
  return Number(SCENE_SCALE.exec(bytes.toString('utf8'))?.[1]);
}

async function viewportSize(page: Page): Promise<{ width: number; height: number }> {
  const box = await page.locator('.bg-viewport').boundingBox();
  assert.ok(box !== null);
  return { width: Math.round(box.width), height: Math.round(box.height) };
}

before(async () => {
  cli = await startCli([FIXTURE, '--no-open', '--port', '0']);
  bigRepo = await writeBigRepo();
  bigCli = await startCli([bigRepo, '--no-open', '--port', '0']);
  oddRepo = await writeOddNamesRepo();
  oddCli = await startCli([oddRepo, '--no-open', '--port', '0']);
  browser = await chromium.launch();
});

afterEach(async () => {
  await Promise.all(contexts.map((context) => context.close()));
  contexts = [];
});

after(async () => {
  await browser?.close();
  await cli?.stop();
  await bigCli?.stop();
  await oddCli?.stop();
  await rm(oddRepo, { recursive: true, force: true });
  await rm(bigRepo, { recursive: true, force: true });
});

describe('brutal-graph export', () => {
  it('downloads a standalone SVG with the title, the nodes and the legend', async () => {
    assert.ok(cli !== null);
    const page = await newPage();
    await openView(page, cli.url);
    const { name, bytes } = await downloadExport(page, {
      format: 'SVG',
      framing: 'Ce que je vois',
    });
    assert.match(name, /^monorepo-simple\.svg$/u);
    const svg = bytes.toString('utf8');
    const parsed = await parseSvgInPage(page, svg);
    assert.equal(parsed.valid, true);
    assert.match(parsed.title, /^monorepo$/u);
    assert.ok(parsed.texts.includes('apps/'));
    assert.ok(parsed.texts.includes('extérieur'));
    assert.doesNotMatch(svg, /\b(?:href|src)=|<image|<style|class=/u);
  });

  it('downloads a PNG at twice the size of the viewport', async () => {
    assert.ok(cli !== null);
    const page = await newPage();
    await openView(page, cli.url);
    const { width } = await viewportSize(page);
    const { name, bytes } = await downloadExport(page, {
      format: 'PNG',
      framing: 'Ce que je vois',
    });
    assert.match(name, /^monorepo-simple\.png$/u);
    assert.equal(hasPngSignature(bytes), true);
    const size = pngDimensions(bytes);
    assert.ok(Math.abs(size.width - 2 * width) <= 2);
    assert.ok(size.height > 2 * 400);
  });

  it('names the file after the current folder and titles it with the breadcrumb', async () => {
    assert.ok(cli !== null);
    const page = await newPage();
    await openView(page, cli.url, '#simple?cwd=apps');
    const { name, bytes } = await downloadExport(page, { format: 'SVG', framing: 'Tout' });
    assert.equal(name, 'monorepo-simple-apps.svg');
    assert.equal((await parseSvgInPage(page, bytes.toString('utf8'))).title, 'monorepo / apps');
  });

  it('frames the whole graph when asked, whatever the zoom', async () => {
    assert.ok(cli !== null);
    const page = await newPage();
    await openView(page, cli.url);
    const before = await downloadExport(page, { format: 'SVG', framing: 'Tout' });
    const viewBefore = await downloadExport(page, { format: 'SVG', framing: 'Ce que je vois' });
    await page.mouse.move(700, 450);
    await page.mouse.wheel(0, -600);
    await page.waitForTimeout(400);
    const after = await downloadExport(page, { format: 'SVG', framing: 'Tout' });
    const viewAfter = await downloadExport(page, { format: 'SVG', framing: 'Ce que je vois' });
    assert.deepEqual(
      await parseSvgInPage(page, after.bytes.toString('utf8')),
      await parseSvgInPage(page, before.bytes.toString('utf8')),
    );
    assert.ok(sceneScale(viewAfter.bytes) > sceneScale(viewBefore.bytes));
    assert.equal(sceneScale(after.bytes), 1);
  });

  it('offers to copy the PNG to the clipboard', async () => {
    assert.ok(cli !== null);
    const page = await newPage();
    await openView(page, cli.url);
    await chooseExport(page, { format: 'SVG', framing: 'Ce que je vois' });
    assert.equal(await page.getByRole('button', { name: 'Copier', exact: true }).count(), 0);
    await chooseExport(page, { format: 'PNG', framing: 'Ce que je vois' });
    await page.getByRole('button', { name: 'Copier', exact: true }).click();
    await page.getByRole('status').filter({ hasText: 'PNG copié' }).waitFor();
    const types: unknown = await page.evaluate(
      'navigator.clipboard.read().then((items) => items[0].types)',
    );
    assert.deepEqual(types, ['image/png']);
  });

  it('tells the user to use SVG when the PNG of the whole graph is too large', async () => {
    assert.ok(bigCli !== null);
    const page = await newPage(1400, 900, bigCli.url);
    await openView(page, bigCli.url, BIG_FRAGMENT);
    await chooseExport(page, { format: 'PNG', framing: 'Tout' });
    await page.getByRole('button', { name: 'Télécharger', exact: true }).click();
    await page
      .getByRole('status')
      .filter({ hasText: 'Trop grand pour un PNG, utilisez SVG' })
      .waitFor();
    const svg = await downloadExport(page, { format: 'SVG', framing: 'Tout' });
    assert.equal((await parseSvgInPage(page, svg.bytes.toString('utf8'))).valid, true);
  });

  it('is usable on a phone', async () => {
    assert.ok(cli !== null);
    const page = await newPage(390, 800);
    await openView(page, cli.url);
    await openExportMenu(page);
    const panel = await page.getByRole('group', { name: 'Exporter' }).boundingBox();
    assert.ok(panel !== null && panel.x >= 0 && panel.x + panel.width <= 390);
    const { name, bytes } = await downloadExport(page, {
      format: 'PNG',
      framing: 'Ce que je vois',
    });
    assert.match(name, /\.png$/u);
    assert.ok(Math.abs(pngDimensions(bytes).width - 2 * 390) <= 2);
  });

  it('closes the menu with Escape', async () => {
    assert.ok(cli !== null);
    const page = await newPage();
    await openView(page, cli.url);
    await openExportMenu(page);
    await page.keyboard.press('Escape');
    await page.getByRole('group', { name: 'Exporter' }).waitFor({ state: 'detached' });
  });

  it('stays a valid SVG and PNG with XML-forbidden characters and emoji in names', async () => {
    assert.ok(oddCli !== null);
    const page = await newPage(1400, 900, oddCli.url);
    await openView(page, oddCli.url);
    const svg = await downloadExport(page, { format: 'SVG', framing: 'Tout' });
    const parsed = await parseSvgInPage(page, svg.bytes.toString('utf8'));
    assert.equal(parsed.valid, true);
    assert.ok(parsed.texts.some((text) => text.includes('chars')));
    assert.ok(Array.from(svg.bytes.toString('utf8')).every(isAllowedCharacter));
    const png = await downloadExport(page, { format: 'PNG', framing: 'Tout' });
    assert.equal(hasPngSignature(png.bytes), true);
  });
});
