import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { externalUses } from '#src/features/app/lib/externalUses.ts';
import { sampleExternalGraph } from '#test/support/lib/externalGraph.ts';

const GRAPH = sampleExternalGraph();
const ALL = ['package', 'builtin', 'http'];

describe('externalUses', () => {
  it('lists nothing while externals are off', () => {
    assert.deepEqual(externalUses(GRAPH, 2, []), []);
  });

  it('lists the packages a file imports and the network targets it calls, with locations', () => {
    assert.deepEqual(externalUses(GRAPH, 1, ALL), [
      {
        label: 'Paquets importés',
        empty: 'Aucun.',
        uses: [
          { key: 'x:package:react', label: 'react', kind: 'paquet', locations: [{ text: '1:1' }] },
        ],
      },
      {
        label: 'Appels réseau',
        empty: 'Aucun.',
        uses: [
          {
            key: 'x:http:api.github.com',
            label: 'api.github.com',
            kind: 'origine HTTP',
            locations: [{ text: '8:3 · /repos/:owner/:repo' }],
          },
        ],
      },
    ]);
  });

  it('lists the built-ins with the packages and marks an unknown target', () => {
    const [packages, network] = externalUses(GRAPH, 2, ALL);
    assert.deepEqual(
      packages?.uses.map((use) => [use.label, use.locations]),
      [
        ['react', [{ text: '1:1' }]],
        ['node:fs', [{ text: '2:20 · node:fs' }]],
      ],
    );
    assert.deepEqual(network?.uses, [
      {
        key: 'x:http:?',
        label: 'cible inconnue',
        kind: 'appel réseau sans cible',
        locations: [{ text: '4:2' }],
      },
    ]);
  });

  it('keeps only the sections of the shown kinds', () => {
    assert.deepEqual(
      externalUses(GRAPH, 1, ['http']).map((section) => section.label),
      ['Appels réseau'],
    );
    assert.deepEqual(
      externalUses(GRAPH, 1, ['package']).map((section) => section.label),
      ['Paquets importés'],
    );
  });

  it('leaves a section empty when the file has none of that kind', () => {
    const [packages, network] = externalUses(GRAPH, 3, ALL);
    assert.deepEqual(packages?.uses.length, 1);
    assert.deepEqual(network?.uses, []);
  });

  it('lists a location once', () => {
    const twice = {
      ...GRAPH,
      externalEdges: GRAPH.externalEdges.map((edge) =>
        edge.from === 1 && edge.to === 0
          ? { ...edge, locations: [...edge.locations, ...edge.locations] }
          : edge,
      ),
    };
    assert.deepEqual(externalUses(twice, 1, ALL)[0]?.uses[0]?.locations, [{ text: '1:1' }]);
  });
});
