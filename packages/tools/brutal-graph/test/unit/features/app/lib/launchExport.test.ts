import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { ExportEvent, ExportRequest } from '#src/features/app/AppTypes.ts';
import { launchExport } from '#src/features/app/lib/launchExport.ts';
import { exportScene } from '#test/support/lib/exportScene.ts';
import { fake, fakeDom } from '#test/support/lib/fakeDom.ts';
import { fakeSection } from '#test/support/lib/fakeSection.ts';
import { recordingDelivery } from '#test/support/lib/recordingDelivery.ts';

const REQUEST: ExportRequest = { format: 'svg', framing: 'view', action: 'download' };

function jobOf(root: ReturnType<typeof fake> | null) {
  const events: ExportEvent[] = [];
  const { model, legend } = exportScene();
  const content = {
    model,
    legend,
    crumbs: [{ path: '', label: 'synthetic', current: true }],
    naming: { project: 'synthetic', view: 'simple', cwd: '' },
  };
  const env = { dom: fakeDom, delivery: recordingDelivery().delivery };
  return {
    events,
    job: { env, root, content, dispatch: (event: ExportEvent) => events.push(event) },
  };
}

async function settled(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 0));
}

describe('launchExport', () => {
  it('reports busy, then the outcome of the export', async () => {
    const { events, job } = jobOf(fake({ tag: 'div', children: [fakeSection()] }));
    launchExport(job, REQUEST);
    await settled();
    assert.deepEqual(
      events.map((event) => (event.type === 'status' ? event.status.kind : event.type)),
      ['busy', 'done'],
    );
  });

  it('exports a drawing content and ends done', async () => {
    const events: ExportEvent[] = [];
    const svg = fake({ tag: 'svg', attributes: { viewBox: '0 0 600 400' } });
    const drawing = fake({ tag: 'div', classes: ['bg-drawing'], children: [svg] });
    const job = {
      env: { dom: fakeDom, delivery: recordingDelivery().delivery },
      root: fake({ tag: 'div', children: [drawing] }),
      content: {
        title: 'synthetic',
        naming: { project: 'synthetic', view: 'cycles', cwd: '' },
        legend: [],
      },
      dispatch: (event: ExportEvent) => events.push(event),
    };
    launchExport(job, REQUEST);
    await settled();
    assert.deepEqual(events.at(-1), {
      type: 'status',
      status: { kind: 'done', message: 'Fichier téléchargé' },
    });
  });

  it('reports a failure when the graph is not on screen', async () => {
    const { events, job } = jobOf(null);
    launchExport(job, REQUEST);
    await settled();
    assert.deepEqual(events.at(-1), {
      type: 'status',
      status: { kind: 'failed', message: 'Échec de l’export' },
    });
  });
});
