import assert from 'node:assert/strict';
import { rm } from 'node:fs/promises';
import { after, afterEach, before, describe, it } from 'node:test';
import { chromium } from 'playwright';
import type { Browser, BrowserContext, Page } from 'playwright';
import { writePathRepo } from '#test/support/lib/writePathRepo.ts';
import { openView } from '#test/support/lib/openView.ts';
import { pageHash } from '#test/support/lib/pageHash.ts';
import { startCli } from '#test/support/lib/startCli.ts';
import { waitForHash } from '#test/support/lib/waitForHash.ts';

type RunningCli = Awaited<ReturnType<typeof startCli>>;

let cli: RunningCli | null = null;
let repo = '';
let browser: Browser | null = null;
let contexts: BrowserContext[] = [];

function baseUrl(): string {
  assert.ok(cli !== null);
  return cli.url;
}

async function newPage(width = 1400, height = 900): Promise<Page> {
  assert.ok(browser !== null);
  const context = await browser.newContext({ viewport: { width, height } });
  contexts.push(context);
  return context.newPage();
}

function details(page: Page): ReturnType<Page['locator']> {
  return page.getByRole('complementary', { name: 'Détails' });
}

function pathSteps(page: Page): ReturnType<Page['locator']> {
  return details(page).locator('.bg-path-step');
}

before(async () => {
  repo = await writePathRepo();
  cli = await startCli([repo, '--no-open', '--port', '0']);
  browser = await chromium.launch();
});

afterEach(async () => {
  await Promise.all(contexts.map((context) => context.close()));
  contexts = [];
});

after(async () => {
  await browser?.close();
  await cli?.stop();
  await rm(repo, { recursive: true, force: true });
});

describe('brutal-graph import path', () => {
  it('picks a target, highlights and lists the path, and survives a reload', async () => {
    const page = await newPage();
    await openView(page, baseUrl(), '#simple?items=1&sel=main.ts');
    await page.getByRole('button', { name: 'Afficher les détails' }).click();
    await details(page).getByRole('button', { name: 'Chemin vers…' }).click();
    const beforePick = pageHash(page);
    await details(page).getByText('Cliquez sur le fichier cible').waitFor();
    await page.getByRole('searchbox', { name: 'Rechercher' }).fill('three');
    await page
      .getByRole('navigation', { name: 'Arborescence des sources' })
      .getByRole('button', { name: 'three.ts' })
      .click();
    await waitForHash(page, (hash) => hash.includes('to=a/deep/three.ts'));
    await details(page).getByText('Chemin 1 / 2').waitFor();
    await page.goBack();
    await waitForHash(page, (hash) => !hash.includes('to='));
    assert.equal(pageHash(page), beforePick);
    await page.goForward();
    await waitForHash(page, (hash) => hash.includes('to=a/deep/three.ts'));
    await details(page).getByText('Chemin 1 / 2').waitFor();
    assert.deepEqual(await pathSteps(page).allTextContents(), [
      'main.ts',
      'a/one.ts',
      'a/deep/three.ts',
    ]);
    assert.equal(await page.locator('.bg-node.bg-on-path, .bg-node.bg-selected').count(), 3);
    assert.equal(await page.locator('.bg-edge-path').count(), 2);
    await details(page).getByRole('button', { name: 'suivant' }).click();
    await details(page).getByText('Chemin 2 / 2').waitFor();
    assert.deepEqual(await pathSteps(page).allTextContents(), [
      'main.ts',
      'b/two.ts',
      'a/deep/three.ts',
    ]);
    await page.reload();
    await page.locator('.bg-box').first().waitFor();
    await details(page).getByText('Chemin 1 / 2').waitFor();
    assert.equal(await page.locator('.bg-edge-path').count(), 2);
    assert.match(pageHash(page), /to=a\/deep\/three\.ts/u);
  });

  it('closes the path with the button and with Escape', async () => {
    const page = await newPage();
    await openView(page, baseUrl(), '#simple?sel=main.ts&to=a/deep/three.ts');
    await details(page).getByRole('button', { name: 'Fermer' }).click();
    await waitForHash(page, (hash) => !hash.includes('to='));
    assert.equal(await page.locator('.bg-edge-path').count(), 0);
    await page.goto(`${baseUrl()}#simple?sel=main.ts&to=a/deep/three.ts`);
    await page.locator('.bg-edge-path').first().waitFor();
    await page.keyboard.press('Escape');
    await waitForHash(page, (hash) => !hash.includes('to='));
  });

  it('says there is no path and swaps to the reverse one', async () => {
    const page = await newPage();
    await openView(page, baseUrl(), '#simple?sel=main.ts&to=z/lonely.ts');
    await details(page).getByText('Aucun chemin d’import de main.ts vers z/lonely.ts').waitFor();
    await details(page).getByRole('button', { name: 'Voir le chemin inverse' }).click();
    await waitForHash(
      page,
      (hash) => hash.includes('sel=z/lonely.ts') && hash.includes('to=main.ts'),
    );
    assert.deepEqual(await pathSteps(page).allTextContents(), ['z/lonely.ts', 'main.ts']);
  });

  it('starts a path from the file selected before', async () => {
    const page = await newPage();
    await openView(page, baseUrl(), '#simple?sel=main.ts');
    await page.getByRole('button', { name: 'Afficher les détails' }).click();
    await page.locator('.bg-node.bg-node-file').filter({ hasText: 'three.ts' }).click();
    await waitForHash(page, (hash) => hash.includes('sel=a/deep/three.ts'));
    await details(page).getByRole('button', { name: 'Chemin depuis main.ts' }).click();
    await waitForHash(
      page,
      (hash) => hash.includes('sel=main.ts') && hash.includes('to=a/deep/three.ts'),
    );
    await details(page).getByText('Chemin 1 / 2').waitFor();
  });

  it('stays usable on a narrow screen', async () => {
    const page = await newPage(390, 800);
    await openView(page, baseUrl(), '#simple?sel=main.ts&to=a/deep/three.ts');
    await details(page).getByText('Chemin 1 / 2').waitFor();
    const overflow = await page.evaluate(
      'document.documentElement.scrollWidth > document.documentElement.clientWidth',
    );
    assert.equal(overflow, false);
    await details(page).getByRole('button', { name: 'suivant' }).click();
    await details(page).getByText('Chemin 2 / 2').waitFor();
    await details(page).getByRole('button', { name: 'Fermer' }).click();
    await waitForHash(page, (hash) => !hash.includes('to='));
  });
});
