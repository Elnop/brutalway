import assert from 'node:assert/strict';
import { rm } from 'node:fs/promises';
import { join } from 'node:path';
import { after, afterEach, before, describe, it } from 'node:test';
import { chromium } from 'playwright';
import type { Browser, BrowserContext, Locator, Page } from 'playwright';
import { writeExternalRepo } from '#test/support/lib/writeExternalRepo.ts';
import { historyLength } from '#test/support/lib/historyLength.ts';
import { openSettings } from '#test/support/lib/openSettings.ts';
import { openView } from '#test/support/lib/openView.ts';
import { pageHash } from '#test/support/lib/pageHash.ts';
import { recordingEditor } from '#test/support/lib/recordingEditor.ts';
import { startCli } from '#test/support/lib/startCli.ts';
import { waitForHash } from '#test/support/lib/waitForHash.ts';

type RunningCli = Awaited<ReturnType<typeof startCli>>;
type Editor = Awaited<ReturnType<typeof recordingEditor>>;

let cli: RunningCli | null = null;
let editor: Editor | null = null;
let repo = '';
let browser: Browser | null = null;
let contexts: BrowserContext[] = [];

function urlOf(): string {
  assert.ok(cli !== null);
  return cli.url;
}

async function newPage(width = 1400, height = 900): Promise<Page> {
  assert.ok(browser !== null);
  const context = await browser.newContext({ viewport: { width, height } });
  contexts.push(context);
  return context.newPage();
}

function external(page: Page, variant: string): Locator {
  return page.locator(`.bg-node-${variant}`);
}

async function labelsOf(locator: Locator): Promise<string[]> {
  return (await locator.locator('.bg-node-label').allTextContents()).toSorted();
}

async function openDetails(page: Page): Promise<Locator> {
  const open = page.getByRole('button', { name: 'Afficher les détails' });
  if ((await open.count()) > 0) {
    await open.click();
  }
  const details = page.getByRole('complementary', { name: 'Détails' });
  await details.waitFor();
  return details;
}

before(async () => {
  repo = await writeExternalRepo();
  editor = await recordingEditor();
  cli = await startCli([repo, '--no-open', '--port', '0'], { VISUAL: editor.command });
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
  await editor?.dispose();
});

describe('brutal-graph external dependencies', () => {
  it('shows none by default and leaves the address as it was', async () => {
    const page = await newPage();
    await openView(page, urlOf());
    assert.equal(await page.locator('.bg-node-dep').count(), 0);
    assert.equal(pageHash(page), '#simple');
    await openSettings(page);
    assert.equal(
      await page.getByRole('checkbox', { name: 'Dépendances externes' }).isChecked(),
      false,
    );
  });

  it('turns the switch on and shows a node of each kind with its legend', async () => {
    const page = await newPage();
    await openView(page, urlOf());
    await openSettings(page);
    await page.getByRole('checkbox', { name: 'Dépendances externes' }).check();
    await waitForHash(page, (hash) => hash.includes('ext=all'));
    assert.deepEqual(await labelsOf(external(page, 'dep-package')), ['react']);
    assert.deepEqual(await labelsOf(external(page, 'dep-builtin')), ['node:fs']);
    assert.deepEqual(await labelsOf(external(page, 'dep-http')), ['/api', 'api.github.com']);
    assert.deepEqual(await labelsOf(external(page, 'dep-unknown')), ['cible inconnue']);
    const legend = (await page.getByRole('group', { name: 'Légende' }).textContent()) ?? '';
    for (const entry of ['paquet npm', 'module Node', 'origine HTTP', 'appel réseau sans cible']) {
      assert.ok(legend.includes(entry), entry);
    }
  });

  it('hides a kind with its filter and goes back to the plain graph when off', async () => {
    const page = await newPage();
    await openView(page, urlOf(), '#simple?ext=all');
    const before = await historyLength(page);
    await openSettings(page);
    await page.getByRole('checkbox', { name: 'Origines HTTP' }).uncheck();
    await waitForHash(page, (hash) => hash.includes('ext=package,builtin'));
    assert.equal(await external(page, 'dep-http').count(), 0);
    assert.equal(await external(page, 'dep-unknown').count(), 0);
    assert.equal(await external(page, 'dep-package').count(), 1);
    await page.getByRole('checkbox', { name: 'Dépendances externes' }).uncheck();
    await waitForHash(page, (hash) => hash === '#simple');
    assert.equal(await page.locator('.bg-node-dep').count(), 0);
    assert.equal(await historyLength(page), before);
  });

  it('lists the packages and network calls of a file with their locations', async () => {
    const page = await newPage();
    await openView(page, urlOf(), '#simple?ext=all&sel=src/app.ts');
    const details = await openDetails(page);
    const packages = details.locator('.bg-info-list').filter({ hasText: 'Paquets importés' });
    assert.match((await packages.textContent()) ?? '', /react.*1:\d+ · react/su);
    assert.match((await packages.textContent()) ?? '', /node:fs.*2:\d+ · node:fs/su);
    const network = details.locator('.bg-info-list').filter({ hasText: 'Appels réseau' });
    assert.match((await network.textContent()) ?? '', /Aucun\./u);
  });

  it('shows the network calls of a file and says a target is unknown', async () => {
    const page = await newPage();
    await openView(page, urlOf(), '#simple?ext=all&sel=src/api.ts');
    const details = await openDetails(page);
    const network = details.locator('.bg-info-list').filter({ hasText: 'Appels réseau' });
    const text = (await network.textContent()) ?? '';
    assert.match(text, /api\.github\.com.*1:\d+ · \/users\/:id/su);
    assert.match(text, /\/api.*2:\d+ · \/api\/users\/:id/su);
    assert.match(text, /cible inconnue.*3:\d+/su);
    assert.equal(await page.locator('.bg-badge-unknown').count(), 1);
  });

  it('opens the source of a file from one of its locations', async () => {
    await editor?.reset();
    const page = await newPage();
    await openView(page, urlOf(), '#simple?ext=all&sel=src/app.ts');
    const details = await openDetails(page);
    await details.getByRole('button', { name: /^1:\d+ · react$/u }).click();
    assert.equal(await editor?.opened(), join(repo, 'src/app.ts'));
  });

  it('selects an external node, lists the files that use it and reveals one', async () => {
    const page = await newPage();
    await openView(page, urlOf(), '#simple?ext=all');
    await external(page, 'dep-package').click();
    await waitForHash(page, (hash) => hash.includes('selx=package:react'));
    assert.equal(pageHash(page).includes('sel='), false);
    const details = await openDetails(page);
    const users = details.locator('.bg-info-list').filter({ hasText: 'Fichiers qui l’utilisent' });
    await users.getByRole('button', { name: 'src/app.ts' }).waitFor();
    assert.deepEqual(await users.locator('.bg-info-item').allTextContents(), [
      'src/app.ts',
      'src/loop/x.ts',
      'src/views/page.ts',
    ]);
    await users.getByRole('button', { name: 'src/app.ts' }).click();
    await waitForHash(page, (hash) => hash.includes('sel=src/app.ts') && !hash.includes('selx'));
  });

  it('keeps ext and selx through a reload and a pasted link', async () => {
    const page = await newPage();
    const fragment = '#simple?selx=http:api.github.com&ext=http';
    await openView(page, urlOf(), fragment);
    assert.equal(
      await external(page, 'dep-http').locator('.bg-node-label').first().textContent(),
      'api.github.com',
    );
    assert.equal(await page.locator('.bg-node.bg-selected').count(), 1);
    assert.equal(await external(page, 'dep-package').count(), 0);
    await page.reload();
    await page.locator('.bg-box').first().waitFor();
    assert.equal(pageHash(page), fragment);
    assert.equal(
      await page.locator('.bg-node.bg-selected .bg-node-label').textContent(),
      'api.github.com',
    );
  });

  it('pushes a history entry when an external is selected', async () => {
    const page = await newPage();
    await openView(page, urlOf(), '#simple?ext=all');
    const before = await historyLength(page);
    await external(page, 'dep-builtin').click();
    await waitForHash(page, (hash) => hash.includes('selx=builtin:node:fs'));
    assert.equal(await historyLength(page), before + 1);
    await page.goBack();
    await waitForHash(page, (hash) => !hash.includes('selx'));
  });

  it('keeps sel over selx in a link that holds both', async () => {
    const page = await newPage();
    await openView(page, urlOf(), '#simple?sel=src/app.ts&selx=package:react&ext=all');
    await waitForHash(page, (hash) => !hash.includes('selx'));
    assert.match(pageHash(page), /sel=src\/app\.ts/u);
  });

  it('draws an edge from a collapsed folder to the externals its files use', async () => {
    const page = await newPage();
    await openView(page, urlOf(), '#simple?shut=src');
    await page.locator('.bg-edge').first().waitFor({ state: 'attached' });
    const plain = await page.locator('.bg-edge').count();
    await page.goto(`${urlOf()}#simple?shut=src&ext=all`);
    await page.locator('.bg-box').first().waitFor();
    await external(page, 'dep-package').first().waitFor();
    assert.ok((await page.locator('.bg-edge').count()) >= plain + 5);
  });

  it('works with the cycles layer on', async () => {
    const page = await newPage();
    await openView(page, urlOf(), '#simple?layer=cycles&ext=all');
    assert.equal(await page.locator('.bg-figure-action').textContent(), 'Cycles 1');
    assert.ok((await page.locator('.bg-edge-cycle').count()) >= 2);
    assert.equal(await external(page, 'dep-package').count(), 1);
  });

  it('counts the packages and HTTP origins on the landing', async () => {
    const page = await newPage();
    await page.goto(urlOf());
    await page.locator('.bg-figures').waitFor();
    const figures = await page.locator('.bg-figure').allTextContents();
    assert.ok(figures.includes('paquets externes1'));
    assert.ok(figures.includes('origines HTTP2'));
  });

  it('is usable on a narrow screen', async () => {
    const page = await newPage(390, 800);
    await openView(page, urlOf());
    await openSettings(page);
    const group = page.getByRole('group', { name: 'Dépendances externes' });
    await group.waitFor();
    await group.getByRole('checkbox', { name: 'Dépendances externes' }).check();
    await group.getByRole('checkbox', { name: 'Modules Node' }).uncheck();
    await waitForHash(page, (hash) => hash.includes('ext=package,http'));
    assert.equal(await external(page, 'dep-builtin').count(), 0);
    assert.equal(await external(page, 'dep-package').count(), 1);
    const overflow = await page.evaluate(
      'document.documentElement.scrollWidth > document.documentElement.clientWidth',
    );
    assert.equal(overflow, false);
  });
});
