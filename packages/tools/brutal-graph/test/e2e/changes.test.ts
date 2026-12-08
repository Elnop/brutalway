import assert from 'node:assert/strict';
import { request as httpRequest } from 'node:http';
import { rm } from 'node:fs/promises';
import { join } from 'node:path';
import { after, afterEach, before, describe, it } from 'node:test';
import { chromium } from 'playwright';
import type { Browser, BrowserContext, Page } from 'playwright';
import { firstState, secondStateChanges } from '#test/support/lib/historyFiles.ts';
import { downloadExport } from '#test/support/lib/exportOnPage.ts';
import { historyRepo } from '#test/support/lib/historyRepo.ts';
import { pageHash } from '#test/support/lib/pageHash.ts';
import { startCli } from '#test/support/lib/startCli.ts';
import { waitForHash } from '#test/support/lib/waitForHash.ts';
import type { HistoryRepo } from '#test/support/types/HistoryTypes.ts';

type RunningCli = Awaited<ReturnType<typeof startCli>>;

const ASYNC_WRITE_MS = 300;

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

  it('summarises the working tree on the card, then follows a new file', async () => {
    assert.ok(repo !== null);
    const page = await newPage();
    const preview = page
      .locator('.bg-card')
      .filter({ hasText: 'Changements' })
      .locator('.bg-changes-preview');
    await page.goto(urlOf(plain));
    await preview.filter({ hasText: 'Aucune modification en cours' }).waitFor();
    await repo.write({ 'src/dirty.ts': 'export const dirty = 1;\n' });
    try {
      await page.reload();
      await preview.filter({ hasText: '+1 ~0 −0' }).waitFor();
    } finally {
      await rm(join(repo.root, 'src/dirty.ts'), { force: true });
    }
  });

  it('goes to the previous and next commits without reloading the page', async () => {
    const page = await newPage();
    await openChanges(page, `?commit=${shaOf('second')}`);
    const title = page.locator('.bg-changes-title');
    await page.getByText('Nouveaux cycles 1').waitFor();
    const before = await title.textContent();
    await page.evaluate('window.stillHere = true');
    await page.getByRole('button', { name: 'Commit suivant' }).click();
    await waitForHash(page, (hash) => hash.includes(`commit=${shaOf('HEAD~1')}`));
    await page.getByText(/Aucun changement de dépendances entre/u).waitFor();
    assert.notEqual(await title.textContent(), before);
    await page.getByRole('button', { name: 'Commit précédent' }).click();
    await waitForHash(page, (hash) => hash.includes(`commit=${shaOf('second')}`));
    await page.getByText('Nouveaux cycles 1').waitFor();
    assert.equal(await title.textContent(), before);
    assert.equal(await page.evaluate('window.stillHere === true'), true);
  });

  it('leaves ghosts unselectable and the link short', async () => {
    const page = await newPage();
    await openChanges(page, `?commit=${shaOf('second')}`);
    const ghost = page.locator('.bg-node.bg-change-removed').first();
    await ghost.waitFor();
    await ghost.click();
    await page.waitForTimeout(ASYNC_WRITE_MS);
    assert.ok(!pageHash(page).includes('sel='));
    await page.locator('.bg-node.bg-change-added').first().click();
    await waitForHash(page, (hash) => hash.includes('sel='));
    assert.ok(!pageHash(page).includes('gone.ts'));
    assert.ok(!pageHash(page).includes('open='));
    assert.ok(!pageHash(page).includes('shut='));
  });

  it('refuses a foreign Host and cross-site requests on the repository routes', async () => {
    const port = new URL(urlOf(plain)).port;
    function status(headers: Record<string, string>, path: string): Promise<number> {
      return new Promise((resolve, reject) => {
        const request = httpRequest(
          { host: '127.0.0.1', port, path, headers: { host: `127.0.0.1:${port}`, ...headers } },
          (response) => {
            response.resume();
            resolve(response.statusCode ?? 0);
          },
        );
        request.once('error', reject);
        request.end();
      });
    }
    const first = shaOf('first');
    for (const path of [
      `/source?path=src/b.ts&rev=${first}`,
      `/compare?commit=${shaOf('second')}`,
      '/commits',
    ]) {
      assert.equal(await status({}, path), 200, path);
      assert.equal(await status({ host: 'evil.example' }, path), 403, path);
      assert.equal(await status({ 'sec-fetch-site': 'cross-site' }, path), 403, path);
      assert.equal(await status({ origin: 'http://evil.example' }, path), 403, path);
    }
  });

  it('serves a source at the revision asked, and only for a path listed there', async () => {
    async function source(query: string): Promise<{ status: number; text: string }> {
      const response = await fetch(`${urlOf(plain)}/source?${query}`);
      return { status: response.status, text: await response.text() };
    }
    const first = shaOf('first');
    const second = shaOf('second');
    assert.deepEqual(await source(`path=src/b.ts&rev=${first}`), {
      status: 200,
      text: 'export const b = 1;\n',
    });
    assert.match((await source(`path=src/b.ts&rev=${second}`)).text, /import \{ a \}/u);
    assert.equal((await source(`path=src/gone.ts&rev=${first}`)).status, 200);
    assert.equal((await source(`path=src/gone.ts&rev=${second}`)).status, 404);
    for (const bad of [
      `path=src/b.ts&rev=--upload-pack=x`,
      `path=src/b.ts&rev=nope`,
      `path=../package.json&rev=${first}`,
      `path=/etc/passwd&rev=${first}`,
      `path=src/b.ts%00&rev=${first}`,
      `path=package.json&rev=${first}`,
    ]) {
      assert.equal((await source(bad)).status, 404, bad);
    }
  });

  it('exports the changes with the comparison in the title and the ghosts styled', async () => {
    const page = await newPage();
    await openChanges(page, `?commit=${shaOf('second')}`);
    await page.locator('.bg-node.bg-change-removed').first().waitFor();
    const { name, bytes } = await downloadExport(page, {
      format: 'SVG',
      framing: 'Ce que je vois',
    });
    const range = `${shaOf('first').slice(0, 7)}..${shaOf('second').slice(0, 7)}`;
    assert.ok(name.includes(range), name);
    const svg = bytes.toString('utf8');
    assert.match(svg, new RegExp(`<title>[^<]*${range}</title>`, 'u'));
    assert.match(svg, /#7c3aed|rgb\(124, ?58, ?237\)/iu);
    assert.match(svg, /stroke-dasharray/u);
    assert.doesNotMatch(svg, /<style|class=|::/u);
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
