import { describe, expect, it } from 'vitest';
import { parseDocsRoute } from '@/features/docs/lib/parseDocsRoute.ts';

describe('parseDocsRoute', () => {
  it('opens the first file of the first source by default', () => {
    expect(parseDocsRoute('/docs', '')).toMatchObject({
      source: { key: 'brutalway' },
      path: 'README.md',
    });
    expect(parseDocsRoute('/docs/', '')).toMatchObject({
      source: { key: 'brutalway' },
      path: 'README.md',
    });
  });

  it('reads the source and the path', () => {
    expect(parseDocsRoute('/docs/brutalway/README/', '')).toStrictEqual({
      source: expect.objectContaining({ key: 'brutalway' }),
      path: 'README.md',
    });
    expect(parseDocsRoute('/docs/brutalway/docs/concepts/intent/', '')).toMatchObject({
      source: { key: 'brutalway' },
      path: 'docs/concepts/intent.md',
    });
  });

  it('keeps the roadmap as it is', () => {
    expect(parseDocsRoute('/docs/brutalway/roadmap/', '')).toMatchObject({ path: 'roadmap' });
  });

  it('opens the template index by default', () => {
    expect(parseDocsRoute('/templates', '')).toMatchObject({
      source: { key: 'all' },
      path: 'README.md',
    });
  });

  it('opens a template page, its docs and its changelog', () => {
    expect(parseDocsRoute('/templates/fastify/', '')).toMatchObject({
      source: { key: 'fastify' },
      path: 'README.md',
    });
    expect(parseDocsRoute('/templates/vite/CHANGELOG/', '')).toMatchObject({
      source: { key: 'vite' },
      path: 'CHANGELOG.md',
    });
  });

  it('opens the package index by default, then each package README and changelog', () => {
    expect(parseDocsRoute('/packages', '')).toMatchObject({
      source: { key: 'packages', directory: 'packages' },
      path: 'README.md',
    });
    expect(parseDocsRoute('/packages/check-tree/README/', '')).toMatchObject({
      source: {
        key: 'check-tree',
        label: '@brutalway/check-tree',
        directory: 'packages/tools/check-tree',
      },
      path: 'README.md',
    });
    expect(parseDocsRoute('/packages/create-brutal/CHANGELOG/', '')).toMatchObject({
      source: { key: 'create-brutal', label: 'create-brutal' },
      path: 'CHANGELOG.md',
    });
  });

  it('opens the new path of a page that moved, with its section', () => {
    expect(parseDocsRoute('/docs/brutalway/docs/intent/', '#bounded')).toMatchObject({
      source: { key: 'brutalway' },
      path: 'docs/concepts/intent.md',
      section: 'bounded',
    });
    expect(parseDocsRoute('/templates/vite/docs/verifications/', '')).toMatchObject({
      source: { key: 'vite' },
      path: 'docs/reference/verifications.md',
    });
    expect(parseDocsRoute('/templates/vite/docs/architecture/', '')).toMatchObject({
      path: 'docs/concepts/architecture.md',
    });
  });

  it('keeps each source in its own section', () => {
    expect(parseDocsRoute('/docs/vite/', '')).toBeUndefined();
    expect(parseDocsRoute('/templates/brutalway/', '')).toBeUndefined();
  });

  it('reads the section from the hash only', () => {
    expect(parseDocsRoute('/docs/brutalway/README/', '#run-it')).toMatchObject({
      section: 'run-it',
    });
    expect(parseDocsRoute('/docs/brutalway/README/', '')).not.toHaveProperty('section');
    expect(parseDocsRoute('/docs/brutalway/README/', '#')).not.toHaveProperty('section');
  });

  it('rejects an unknown source and a malformed escape', () => {
    expect(parseDocsRoute('/docs/unknown/readme/', '')).toBeUndefined();
    expect(parseDocsRoute('/docs/brutalway/%E0%A4%A/', '')).toBeUndefined();
  });
});
