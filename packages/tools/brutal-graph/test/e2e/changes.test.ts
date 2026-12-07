import assert from 'node:assert/strict';
import { rm } from 'node:fs/promises';
import { join } from 'node:path';
import { after, afterEach, before, describe, it } from 'node:test';
import { chromium } from 'playwright';
import type { Browser, BrowserContext, Page } from 'playwright';
import { firstState, secondStateChanges } from '#test/support/lib/historyFiles.ts';
import { historyRepo } from '#test/support/lib/historyRepo.ts';
import { pageHash } from '#test/support/lib/pageHash.ts';
import { startCli } from '#test/support/lib/startCli.ts';
import { waitForHash } from '#test/support/lib/waitForHash.ts';
import type { HistoryRepo } from '#test/support/types/HistoryTypes.ts';

type RunningCli = Awaited<ReturnType<typeof startCli>>;

let repo: HistoryRepo | null = null;
let compared: RunningCli | null = null;
let plain: RunningCli | null = null;
let browser: Browser | null = null;
let contexts: BrowserContext[] = [];

function shaOf(revision: string): string {
  assert.ok(repo !== null);
  return repo.git('rev-parse', revision);
}

function urlOf(cli: RunningCli | null): string {
  assert.ok(cli !== null);
  return cli.url.split('#')[0] ?? cli.url;
}

async function commitAll(message: string): Promise<void> {
  assert.ok(repo !== null);
  repo.git('add', '-A');
  repo.git('commit', '--quiet', '-m', message);
}

async function newPage(width = 1400, height = 900): Promise<Page> {
  assert.ok(browser !== null);
  const context = await browser.newContext({ viewport: { width, height } });
  contexts.push(context);
  return context.newPage();
}

async function openChanges(page: Page, fragment: string): Promise<void> {
  await page.goto(`${urlOf(plain)}#changes${fragment}`);
  await page.getByRole('region', { name: 'Changements' }).waitFor();
}

before(async () => {
  repo = await historyRepo();
  await repo.write(firstState());
  await commitAll('first');
  repo.git('tag', 'first');
  await repo.move('src/old.ts', 'src/renamed.ts');
  await rm(join(repo.root, 'src/gone.ts'));
  await repo.write(secondStateChanges());
  await commitAll('second');
  repo.git('tag', 'second');
  await repo.write({ 'src/b.ts': "import { a } from './a.ts';\nexport const b = a + 0;\n" });
  await commitAll('same imports');
  await repo.write({ 'src/extra.ts': "import './c.ts';\n" });
  await commitAll('extra');
  compared = await startCli([repo.root, '--compare', 'first..second', '--no-open', '--port', '0']);
  plain = await startCli([repo.root, '--no-open', '--port', '0']);
  browser = await chromium.launch();
});

afterEach(async () => {
  await Promise.all(contexts.map((context) => context.close()));
  contexts = [];
});

after(async () => {
  await browser?.close();
  await compared?.stop();
  await plain?.stop();
  await repo?.remove();
});

describe('brutal-graph changes view', () => {
  it('opens on the changes of --compare and draws the new cycle', async () => {
    assert.ok(compared !== null);
    const page = await newPage();
    await page.goto(compared.url);
    await page.getByRole('region', { name: 'Changements' }).waitFor();
    assert.match(pageHash(page), /^#changes\?/u);
    assert.match(pageHash(page), /base=/u);
    await page.getByText('Nouveaux cycles 1').waitFor();
    await page.locator('.bg-edge-new-cycle').first().waitFor({ state: 'attached' });
    assert.ok((await page.locator('.bg-edge-added').count()) > 0);
    assert.ok((await page.locator('.bg-edge-removed').count()) > 0);
  });

  it('offers the card on the landing page and opens the last commit', async () => {
    const page = await newPage();
    await page.goto(urlOf(plain));
    await page.locator('.bg-card').filter({ hasText: 'Changements' }).click();
    await page.getByRole('region', { name: 'Changements' }).waitFor();
    assert.match(pageHash(page), /^#changes/u);
    await page.getByText('Imports ajoutés 1').waitFor();
  });

  it('goes to the previous and next commits without reloading the page', async () => {
    const page = await newPage();
    await openChanges(page, `?commit=${shaOf('second')}`);
    await page.evaluate('window.stillHere = true');
    await page.getByRole('button', { name: 'Commit suivant' }).click();
    await waitForHash(page, (hash) => hash.includes(`commit=${shaOf('HEAD~1')}`));
    await page.getByRole('button', { name: 'Commit précédent' }).click();
    await waitForHash(page, (hash) => hash.includes(`commit=${shaOf('second')}`));
    assert.equal(await page.evaluate('window.stillHere === true'), true);
  });

  it('says nothing changed when only the code of a file changed', async () => {
    const page = await newPage();
    await openChanges(page, `?commit=${shaOf('HEAD~1')}`);
    await page.getByText(/Aucun changement de dépendances entre/u).waitFor();
    await page.getByRole('button', { name: 'Commit suivant' }).waitFor();
  });

  it('goes back to the landing page', async () => {
    const page = await newPage();
    await openChanges(page, `?commit=${shaOf('second')}`);
    await page.getByRole('button', { name: 'Accueil' }).click();
    await page.locator('.bg-card').first().waitFor();
  });

  it('stays usable on a phone', async () => {
    const page = await newPage(390, 800);
    await openChanges(page, `?commit=${shaOf('second')}`);
    await page.getByText('Nouveaux cycles 1').waitFor();
    await page.getByRole('button', { name: 'Commit suivant' }).waitFor();
    const overflow = await page.evaluate(
      'document.documentElement.scrollWidth - document.documentElement.clientWidth',
    );
    assert.ok(Number(overflow) <= 0);
  });
});
