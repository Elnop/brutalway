import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { ExportContent, ExportRequest } from '#src/features/app/AppTypes.ts';
import { runExport } from '#src/features/app/lib/runExport.ts';
import { exportScene } from '#test/support/lib/exportScene.ts';
import { fake, fakeDom } from '#test/support/lib/fakeDom.ts';
import { fakeSection } from '#test/support/lib/fakeSection.ts';
import { recordingDelivery } from '#test/support/lib/recordingDelivery.ts';

const NAMING = { project: 'synthetic', view: 'simple', cwd: 'src' };

function contentOf(widen = 0): ExportContent {
  const { model, legend } = exportScene();
  const [box] = model.boxes;
  const wide =
    box === undefined
      ? []
      : [{ ...box, rect: { ...box.rect, w: box.rect.w + widen, h: box.rect.h + widen } }];
  return {
    model: { ...model, boxes: wide },
    legend,
    crumbs: [{ path: '', label: 'synthetic', current: true }],
    naming: NAMING,
  };
}

async function run(request: ExportRequest, content = contentOf()) {
  const delivery = recordingDelivery();
  const root = fake({ tag: 'div', children: [fakeSection()] });
  const status = await runExport(
    { dom: fakeDom, delivery: delivery.delivery },
    root,
    content,
    request,
  );
  return { status, calls: delivery.calls };
}

describe('runExport', () => {
  it('downloads the svg under the sanitized name', async () => {
    const { status, calls } = await run({ format: 'svg', framing: 'view', action: 'download' });
    assert.deepEqual(status, { kind: 'done', message: 'Fichier téléchargé' });
    assert.deepEqual(calls.downloads, [
      { name: 'synthetic-simple-src.svg', type: 'image/svg+xml' },
    ]);
  });

  it('renders the png at twice the size of the framed view and downloads it', async () => {
    const { status, calls } = await run({ format: 'png', framing: 'view', action: 'download' });
    assert.equal(status.kind, 'done');
    assert.equal(calls.renders[0]?.width, 1600);
    assert.deepEqual(
      calls.downloads.map((download) => download.name),
      ['synthetic-simple-src.png'],
    );
  });

  it('copies the png instead of downloading it when asked', async () => {
    const { status, calls } = await run({ format: 'png', framing: 'view', action: 'copy' });
    assert.deepEqual(status, { kind: 'done', message: 'PNG copié dans le presse-papiers' });
    assert.equal(calls.copies, 1);
    assert.equal(calls.downloads.length, 0);
  });

  it('tells the user to use svg instead of rendering a png that is too large', async () => {
    const request: ExportRequest = { format: 'png', framing: 'all', action: 'download' };
    const { status, calls } = await run(request, contentOf(6000));
    assert.deepEqual(status, { kind: 'failed', message: 'Trop grand pour un PNG, utilisez SVG' });
    assert.equal(calls.renders.length, 0);
  });

  it('still exports a very large scene as svg', async () => {
    const request: ExportRequest = { format: 'svg', framing: 'all', action: 'download' };
    assert.equal((await run(request, contentOf(6000))).status.kind, 'done');
  });

  it('fails when the graph is not on screen', async () => {
    const delivery = recordingDelivery();
    const request: ExportRequest = { format: 'svg', framing: 'view', action: 'download' };
    const env = { dom: fakeDom, delivery: delivery.delivery };
    const status = await runExport(env, fake({ tag: 'div' }), contentOf(), request);
    assert.deepEqual(status, { kind: 'failed', message: 'Échec de l’export' });
  });
});
