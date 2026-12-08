import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PNG_TOO_LARGE } from '#src/features/app/configs/AppConfig.ts';
import type { DrawingContent, ExportRequest } from '#src/features/app/AppTypes.ts';
import { runDrawingExport } from '#src/features/app/lib/runDrawingExport.ts';
import { fake, fakeDom } from '#test/support/lib/fakeDom.ts';
import { legendElement } from '#test/support/lib/legendElement.ts';
import { recordingDelivery } from '#test/support/lib/recordingDelivery.ts';

const CONTENT: DrawingContent = {
  title: 'synthetic / cycle',
  naming: { project: 'synthetic', view: 'cycles', cwd: '' },
  legend: [],
};

function rootOf(viewBox: string) {
  const svg = fake({ tag: 'svg', attributes: { viewBox } });
  const area = fake({ tag: 'div', classes: ['bg-drawing'], children: [svg] });
  return fake({ tag: 'div', children: [area, legendElement()] });
}

async function run(request: ExportRequest, root = rootOf('0 0 600 400')) {
  const recorder = recordingDelivery();
  const status = await runDrawingExport(
    { dom: fakeDom, delivery: recorder.delivery },
    root,
    CONTENT,
    request,
  );
  return { status, calls: recorder.calls };
}

describe('runDrawingExport', () => {
  it('downloads the svg under the sanitized name', async () => {
    const { status, calls } = await run({ format: 'svg', framing: 'view', action: 'download' });
    assert.equal(status.kind, 'done');
    assert.deepEqual(
      calls.downloads.map((download) => download.name),
      ['synthetic-cycles.svg'],
    );
  });

  it('refuses a png that is too large', async () => {
    const request: ExportRequest = { format: 'png', framing: 'view', action: 'download' };
    const { status } = await run(request, rootOf('0 0 60000 400'));
    assert.deepEqual(status, { kind: 'failed', message: PNG_TOO_LARGE });
  });

  it('fails when the drawing is not on screen', async () => {
    const request: ExportRequest = { format: 'svg', framing: 'view', action: 'download' };
    const { status } = await run(request, fake({ tag: 'div' }));
    assert.deepEqual(status, { kind: 'failed', message: 'Échec de l’export' });
  });
});
