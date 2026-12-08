import assert from 'node:assert/strict';
import { after, afterEach, before, describe, it } from 'node:test';
import { chromium } from 'playwright';
import type { Browser, BrowserContext, Page } from 'playwright';
import { historyRepo } from '#test/support/lib/historyRepo.ts';
import { openSettings } from '#test/support/lib/openSettings.ts';
import { pageHash } from '#test/support/lib/pageHash.ts';
import { startCli } from '#test/support/lib/startCli.ts';
import { waitForHash } from '#test/support/lib/waitForHash.ts';
import type { HistoryRepo } from '#test/support/types/HistoryTypes.ts';

type RunningCli = Awaited<ReturnType<typeof startCli>>;

const LABEL = 'Masquer les fichiers inchangés';

let repo: HistoryRepo | null = null;
let cli: RunningCli | null = null;
let browser: Browser | null = null;
let contexts: BrowserContext[] = [];

async function newPage(): Promise<Page> {
  assert.ok(browser !== null);
  const context = await browser.newContext({ viewport: { width: 1400, height: 900 } });
  contexts.push(context);
  return context.newPage();
}

async function openChanges(page: Page, fragment = '', revision = 'HEAD~1'): Promise<void> {
  assert.ok(repo !== null && cli !== null);
  const url = cli.url.split('#')[0] ?? cli.url;
  await page.goto(`${url}#changes?commit=${repo.git('rev-parse', revision)}${fragment}`);
  await page.getByRole('region', { name: 'Changements' }).waitFor();
}

async function drawn(page: Page): Promise<string> {
  return (await page.locator('.bg-graph').textContent()) ?? '';
}

async function toggleInactive(page: Page): Promise<void> {
  await openSettings(page);
  await page.getByRole('checkbox', { name: LABEL }).click();
}

before(async () => {
  repo = await historyRepo();
  await repo.write({
    'package.json': '{"name":"quiet"}',
    'a.ts': "import { b } from './b.ts';\nexport const a = b;\n",
    'b.ts': 'export const b = 1;\n',
    'solo.ts': 'export const solo = 1;\n',
    'quiet/idle.ts': 'export const idle = 1;\n',
  });
  repo.git('add', '-A');
  repo.git('commit', '--quiet', '-m', 'first');
  await repo.write({ 'fresh.ts': "import { a } from './a.ts';\nexport const fresh = a;\n" });
  repo.git('add', '-A');
  repo.git('commit', '--quiet', '-m', 'second');
  await repo.write({
    'x.test.ts': "import { y } from './y.test.ts';\nexport const x = y;\n",
    'y.test.ts': 'export const y = 1;\n',
  });
  repo.git('add', '-A');
  repo.git('commit', '--quiet', '-m', 'third');
  cli = await startCli([repo.root, '--no-open', '--port', '0']);
  browser = await chromium.launch();
});

afterEach(async () => {
  await Promise.all(contexts.map((context) => context.close()));
  contexts = [];
});

after(async () => {
  await browser?.close();
  await cli?.stop();
  await repo?.remove();
});

async function openDrawn(page: Page, fragment = ''): Promise<void> {
  await openChanges(page, fragment);
  await page.locator('.bg-graph .bg-node').first().waitFor();
}

describe('brutal-graph changes view, unchanged files', () => {
  it('hides the unchanged files and their folders by default, with a plain link', async () => {
    const page = await newPage();
    await openDrawn(page);
    const text = await drawn(page);
    assert.ok(text.includes('fresh.ts') && text.includes('a.ts'));
    assert.ok(!text.includes('solo.ts') && !text.includes('b.ts') && !text.includes('quiet'));
    assert.ok(!pageHash(page).includes('inactive'));
  });

  it('words the setting for the unchanged files and shows them again once it is off', async () => {
    const page = await newPage();
    await openDrawn(page);
    await openSettings(page);
    assert.equal(await page.getByRole('checkbox', { name: LABEL }).isChecked(), true);
    await toggleInactive(page);
    await waitForHash(page, (hash) => hash.includes('inactive=0'));
    const text = await drawn(page);
    assert.ok(text.includes('solo.ts') && text.includes('b.ts') && text.includes('quiet'));
  });

  it('keeps the choice after a reload and drops it from the link when it is back on', async () => {
    const page = await newPage();
    await openDrawn(page);
    await toggleInactive(page);
    await waitForHash(page, (hash) => hash.includes('inactive=0'));
    await page.reload();
    await page.locator('.bg-graph .bg-node').first().waitFor();
    assert.ok((await drawn(page)).includes('solo.ts'));
    await toggleInactive(page);
    await waitForHash(page, (hash) => !hash.includes('inactive'));
    assert.ok(!(await drawn(page)).includes('solo.ts'));
  });

  it('opens with the unchanged files shown from a link that says inactive=0', async () => {
    const page = await newPage();
    await openDrawn(page, '&inactive=0');
    assert.ok((await drawn(page)).includes('solo.ts'));
  });

  it('keeps an unchanged file drawn once it is picked in the tree', async () => {
    const page = await newPage();
    await openDrawn(page);
    assert.ok(!(await drawn(page)).includes('solo.ts'));
    await page.locator('.bg-tree-row', { hasText: 'solo.ts' }).click();
    await waitForHash(page, (hash) => hash.includes('sel=solo.ts'));
    assert.ok((await drawn(page)).includes('solo.ts'));
  });

  it('says only tests changed instead of an empty canvas, and shows them on request', async () => {
    const page = await newPage();
    await openChanges(page, '', 'HEAD');
    await page.getByText('Seuls des tests ont changé').waitFor();
    assert.equal(await page.locator('.bg-graph').count(), 0);
    await page.getByRole('button', { name: 'Afficher les tests' }).click();
    await waitForHash(page, (hash) => hash.includes('tests=1'));
    await page.locator('.bg-graph .bg-node').first().waitFor();
    assert.ok((await drawn(page)).includes('x.test.ts'));
  });
});
