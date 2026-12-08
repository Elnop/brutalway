import assert from 'node:assert/strict';
import { rm } from 'node:fs/promises';
import { join } from 'node:path';
import { after, afterEach, before, describe, it } from 'node:test';
import { chromium } from 'playwright';
import type { Browser, BrowserContext, Locator, Page } from 'playwright';
import { cardBoxes } from '#test/support/lib/cardBoxes.ts';
import { clipboardText } from '#test/support/lib/clipboardText.ts';
import { enterApps } from '#test/support/lib/enterApps.ts';
import { historyLength } from '#test/support/lib/historyLength.ts';
import { lastCrumb } from '#test/support/lib/lastCrumb.ts';
import { openSettings } from '#test/support/lib/openSettings.ts';
import { openView } from '#test/support/lib/openView.ts';
import { pageHash } from '#test/support/lib/pageHash.ts';
import { pressDepth } from '#test/support/lib/pressDepth.ts';
import { selectMain } from '#test/support/lib/selectMain.ts';
import { startCli } from '#test/support/lib/startCli.ts';
import { waitForHash } from '#test/support/lib/waitForHash.ts';
import { writeFocusRepo } from '#test/support/lib/writeFocusRepo.ts';

type RunningCli = Awaited<ReturnType<typeof startCli>>;

const FIXTURE = join('test', 'support', 'fixtures', 'monorepo');
const MAIN_PATH = 'apps/web/src/main.tsx';

let cli: RunningCli | null = null;
let browser: Browser | null = null;
let contexts: BrowserContext[] = [];

function runningCli(): RunningCli {
  assert.ok(cli !== null);
  return cli;
}

async function newContext(width = 1400, height = 900): Promise<BrowserContext> {
  assert.ok(browser !== null);
  const context = await browser.newContext({
    viewport: { width, height },
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  contexts.push(context);
  return context;
}

async function newPage(width = 1400, height = 900): Promise<Page> {
  return (await newContext(width, height)).newPage();
}

function simpleCard(page: Page): Locator {
  return page.locator('.bg-card').filter({ hasText: 'Vue simple' });
}

async function openLanding(page: Page): Promise<void> {
  await page.goto(runningCli().url);
  await page.locator('.bg-card').first().waitFor();
}

before(async () => {
  cli = await startCli([FIXTURE, '--no-open', '--port', '0']);
  browser = await chromium.launch();
});

afterEach(async () => {
  await Promise.all(contexts.map((context) => context.close()));
  contexts = [];
});

after(async () => {
  await browser?.close();
  await cli?.stop();
});

describe('brutal-graph root', () => {
  it('lands on the project name and opens the simple view from its card', async () => {
    const page = await newPage();
    await openLanding(page);
    assert.equal(await page.locator('.bg-landing-name').textContent(), 'monorepo');
    assert.deepEqual(await page.locator('.bg-card-name').allTextContents(), [
      'Vue simple',
      'Santé',
      'Points chauds',
      'Changements',
    ]);
    await simpleCard(page).click();
    await page.locator('.bg-viewport .bg-box').first().waitFor();
    assert.equal(pageHash(page), '#simple');
  });

  it('counts what the views count and says how many tests it left out', async () => {
    const page = await newPage();
    await openLanding(page);
    const totals = (await page.locator('.bg-landing-totals').textContent()) ?? '';
    const files = /^(\d+) fichiers \(\+ (\d+) tests?\)/u.exec(totals);
    const imports = /· (\d+) imports?/u.exec(totals);
    assert.ok(files !== null && imports !== null, totals);
    await simpleCard(page).click();
    await page.locator('.bg-viewport .bg-box').first().waitFor();
    assert.equal(
      await page.locator('.bg-project').textContent(),
      `${files[1]} fichiers · ${imports[1]} imports`,
    );
  });

  it('goes back to the landing, forward to the view, and home from the header', async () => {
    const page = await newPage();
    await openLanding(page);
    await simpleCard(page).click();
    await page.locator('.bg-viewport .bg-box').first().waitFor();
    await selectMain(page);
    const state = pageHash(page);
    await page.goBack();
    await page.goBack();
    await page.locator('.bg-card').first().waitFor();
    await page.goForward();
    await page.locator('.bg-viewport .bg-box').first().waitFor();
    await page.goForward();
    await waitForHash(page, (hash) => hash === state);
    await page.locator('.bg-node.bg-selected').first().waitFor();
    await page.locator('.bg-home').click();
    await page.locator('.bg-card').first().waitFor();
    assert.ok(page.url().endsWith('#'));
    await page.goBack();
    await page.locator('.bg-viewport .bg-box').first().waitFor();
    assert.equal(pageHash(page), state);
  });

  it('stays on the landing after Accueil and a reload', async () => {
    const page = await newPage();
    await openView(page, runningCli().url);
    await page.locator('.bg-home').click();
    await page.locator('.bg-card').first().waitFor();
    await page.reload();
    await page.locator('.bg-card').first().waitFor();
    assert.ok(page.url().endsWith('#'));
    assert.equal(await page.locator('.bg-viewport').count(), 0);
  });

  it('keeps selection, folder and depth in the hash and groups history steps', async () => {
    const page = await newPage();
    await openView(page, runningCli().url);
    await enterApps(page);
    const afterFolder = await historyLength(page);
    await selectMain(page);
    const afterSelection = await historyLength(page);
    assert.equal(afterSelection, afterFolder + 1);
    await pressDepth(page, '3');
    assert.equal(await historyLength(page), afterSelection);
    const hash = pageHash(page);
    assert.match(hash, /sel=/u);
    assert.match(hash, /cwd=apps/u);
    assert.match(hash, /depth=3/u);
    await page.goBack();
    await waitForHash(page, (hash) => !hash.includes('sel='));
    assert.match(pageHash(page), /cwd=apps/u);
    assert.doesNotMatch(pageHash(page), /depth=/u);
  });

  it('copies a link that reopens the same state in a new page', async () => {
    const context = await newContext();
    const page = await context.newPage();
    await openView(page, runningCli().url);
    await enterApps(page);
    await selectMain(page);
    await pressDepth(page, '3');
    const button = page.locator('.bg-copy-link');
    assert.match((await button.getAttribute('title')) ?? '', /cette machine/u);
    await button.click();
    await page.getByRole('button', { name: 'Lien copié' }).waitFor();
    const link = await clipboardText(page);
    assert.equal(link, page.url());
    const copy = await context.newPage();
    await copy.goto(link);
    await copy.locator('.bg-viewport .bg-box').first().waitFor();
    assert.equal(await lastCrumb(copy), await lastCrumb(page));
    assert.equal(pageHash(copy), pageHash(page));
    await openSettings(copy);
    await copy
      .getByRole('group', { name: 'Profondeur du focus' })
      .getByRole('button', { name: '3', exact: true })
      .and(copy.locator('[aria-pressed="true"]'))
      .waitFor();
    await copy.locator('.bg-node.bg-selected').first().waitFor();
    assert.match(
      (await copy.locator('.bg-copy-link').getAttribute('title')) ?? '',
      /cette machine/u,
    );
  });

  it('copies the landing link from the landing', async () => {
    const page = await newPage();
    await openLanding(page);
    await page.getByRole('button', { name: 'Copier le lien' }).click();
    await page.getByRole('button', { name: 'Lien copié' }).waitFor();
    assert.equal(await clipboardText(page), page.url());
  });

  it('keeps the folder of a deep link on reload without adding history entries', async () => {
    const page = await newPage();
    await page.goto(`${runningCli().url}#simple?cwd=apps`);
    await page.locator('.bg-viewport .bg-box').first().waitFor();
    const length = await historyLength(page);
    assert.equal(await lastCrumb(page), 'apps');
    await page.reload();
    await page.locator('.bg-viewport .bg-box').first().waitFor();
    assert.equal(await lastCrumb(page), 'apps');
    assert.equal(await historyLength(page), length);
  });

  it('opens a deep link on its own without a default-state step behind it', async () => {
    const page = await newPage();
    await page.goto('about:blank');
    const before = await historyLength(page);
    const hash = `#simple?sel=${MAIN_PATH}&cwd=apps`;
    await page.goto(`${runningCli().url}${hash}`);
    await page.locator('.bg-viewport .bg-box').first().waitFor();
    await page.waitForTimeout(300);
    assert.equal(await historyLength(page), before + 1);
    assert.equal(pageHash(page), hash);
    await page.goBack();
    assert.equal(page.url(), 'about:blank');
  });

  it('names an ignored link value in a notice, cleans the hash and can dismiss it', async () => {
    const page = await newPage();
    await page.goto(`${runningCli().url}#simple?sel=nowhere/missing.ts&cwd=apps`);
    await page.locator('.bg-viewport .bg-box').first().waitFor();
    const notice = page.locator('.bg-notice');
    await notice.waitFor();
    assert.match((await notice.textContent()) ?? '', /nowhere\/missing\.ts/u);
    await waitForHash(page, (hash) => !hash.includes('missing'));
    assert.equal(pageHash(page), '#simple?cwd=apps');
    await notice.getByRole('button', { name: 'Fermer' }).click();
    await notice.waitFor({ state: 'hidden' });
  });

  it('ignores a link to an unknown layer and still offers the registered ones', async () => {
    const page = await newPage();
    await page.goto(`${runningCli().url}#simple?layer=x`);
    await page.locator('.bg-viewport .bg-box').first().waitFor();
    const notice = page.locator('.bg-notice');
    await notice.waitFor();
    assert.match((await notice.textContent()) ?? '', /layer=x/u);
    await waitForHash(page, (hash) => !hash.includes('layer'));
    await openSettings(page);
    await page.getByRole('radiogroup', { name: 'Calque' }).waitFor();
    assert.equal(await page.getByRole('radio', { name: 'Cycles' }).isChecked(), false);
  });

  it('replaces an unknown view address with the landing and still shows the notice', async () => {
    const page = await newPage();
    await page.goto(`${runningCli().url}#timeline`);
    await page.locator('.bg-card').first().waitFor();
    const notice = page.locator('.bg-notice');
    await notice.waitFor();
    assert.match((await notice.textContent()) ?? '', /timeline/u);
    await waitForHash(page, (hash) => hash === '');
    assert.ok(page.url().endsWith('#'));
    await page.getByRole('button', { name: 'Copier le lien' }).click();
    await page.getByRole('button', { name: 'Lien copié' }).waitFor();
    assert.ok((await clipboardText(page)).endsWith('#'));
    await notice.getByRole('button', { name: 'Fermer' }).click();
    await notice.waitFor({ state: 'hidden' });
  });

  it('carries the stored budget into the entry hash, also in a fresh page', async () => {
    const context = await newContext();
    const page = await context.newPage();
    await openView(page, runningCli().url);
    await openSettings(page);
    const input = page.getByRole('textbox', { name: 'Nombre d’éléments affichés' });
    await input.fill('7');
    await input.blur();
    await page.locator('.bg-home').click();
    await simpleCard(page).click();
    await page.locator('.bg-viewport .bg-box').first().waitFor();
    assert.equal(pageHash(page), '#simple?items=7');
    await openSettings(page);
    assert.equal(await input.inputValue(), '7');

    assert.ok(browser !== null);
    const fresh = await browser.newContext({
      viewport: { width: 1400, height: 900 },
      storageState: await context.storageState(),
    });
    contexts.push(fresh);
    const reopened = await fresh.newPage();
    await openLanding(reopened);
    await simpleCard(reopened).click();
    await reopened.locator('.bg-viewport .bg-box').first().waitFor();
    assert.equal(pageHash(reopened), '#simple?items=7');
    await openSettings(reopened);
    assert.equal(await input.inputValue(), '7');
  });

  it('shows a clickable landing card without horizontal scroll on a narrow screen', async () => {
    const page = await newPage(390, 800);
    await openLanding(page);
    const overflow = await page.evaluate(
      'document.documentElement.scrollWidth > document.documentElement.clientWidth',
    );
    assert.equal(overflow, false);
    await simpleCard(page).click();
    await page.locator('.bg-viewport .bg-box').first().waitFor();
    assert.equal(pageHash(page), '#simple');
  });
});

describe('brutal-graph landing cards of the focus views', () => {
  let focusCli: RunningCli | null = null;
  let focusRepo = '';

  before(async () => {
    focusRepo = await writeFocusRepo();
    focusCli = await startCli([focusRepo, '--no-open', '--port', '0']);
  });

  after(async () => {
    await focusCli?.stop();
    await rm(focusRepo, { recursive: true, force: true });
  });

  async function focusLanding(): Promise<Page> {
    assert.ok(focusCli !== null);
    const page = await newPage();
    await page.goto(focusCli.url);
    await page.locator('.bg-card').first().waitFor();
    return page;
  }

  function cardOf(page: Page, name: string): Locator {
    return page.locator('.bg-card').filter({ hasText: name });
  }

  it('previews the cycles as a ring and the hottest files as bars', async () => {
    const page = await focusLanding();
    const health = cardOf(page, 'Santé');
    assert.equal(await health.locator('.bg-cycles-headline').textContent(), '2 cycles');
    assert.equal(await health.locator('.bg-cycles-more').textContent(), '+1 autre');
    assert.ok((await health.locator('.bg-thumbnail circle').count()) >= 2);
    const hot = cardOf(page, 'Points chauds').locator('.bg-bar-row').first();
    assert.match((await hot.textContent()) ?? '', /^hub\.ts.*41$/u);
    const folders = cardOf(page, 'Vue simple').locator('.bg-bar-row');
    assert.ok((await folders.count()) >= 3);
  });

  it('opens the dedicated views from Santé and Points chauds', async () => {
    const page = await focusLanding();
    await cardOf(page, 'Santé').click();
    await waitForHash(page, (hash) => hash.startsWith('#cycles'));
    await page.goBack();
    await page.locator('.bg-card').first().waitFor();
    await cardOf(page, 'Points chauds').click();
    await waitForHash(page, (hash) => hash.startsWith('#hot'));
    assert.match(pageHash(page), /^#hot/u);
  });
});

describe('brutal-graph landing layout', () => {
  async function wideLanding(width: number): Promise<Page> {
    const page = await newPage(width, 900);
    await openLanding(page);
    return page;
  }

  it('shows the four cards with a preview and the same height', async () => {
    const page = await wideLanding(1400);
    assert.equal(await page.locator('.bg-card').count(), 4);
    const previews = page.locator('.bg-card-preview');
    await previews.last().waitFor();
    const boxes = (await cardBoxes(page)).map((box) => Math.round(box.height));
    assert.equal(new Set(boxes).size, 1, boxes.join(' '));
    const figures = await page.locator('.bg-bar-row').count();
    assert.ok(figures > 0);
  });

  it('draws the root-level graph behind the cards above 900 px, not below', async () => {
    const wide = await wideLanding(1400);
    await wide.locator('.bg-backdrop .bg-node').first().waitFor();
    assert.equal(await wide.locator('.bg-backdrop').getAttribute('aria-hidden'), 'true');
    assert.equal(
      await wide.evaluate("getComputedStyle(document.querySelector('.bg-backdrop')).pointerEvents"),
      'none',
    );
    const narrow = await wideLanding(880);
    assert.equal(await narrow.locator('.bg-backdrop').count(), 0);
  });

  it('stacks the cards in one column on a narrow screen and keeps the previews', async () => {
    const page = await wideLanding(390);
    const lefts = (await cardBoxes(page)).map((box) => Math.round(box.x));
    assert.equal(new Set(lefts).size, 1);
    assert.ok((await page.locator('.bg-card-preview').count()) >= 3);
  });

  it('opens a card from the keyboard', async () => {
    const page = await wideLanding(1400);
    await page.locator('.bg-card').filter({ hasText: 'Santé' }).focus();
    await page.keyboard.press('Enter');
    await waitForHash(page, (hash) => hash.startsWith('#cycles'));
    assert.match(pageHash(page), /^#cycles/u);
  });
});
