import { describe, expect, it } from 'vitest';
import { renderPage } from '@/app/prerender/render/renderPage.tsx';

const DOCS = { markdown: '# Title\n\nBody text', entries: [], categories: [] };

describe('renderPage', () => {
  it('renders the landing page without a browser', async () => {
    const html = await renderPage({ pathname: '/', docs: undefined });
    expect(html).toContain('<h1');
    expect(html).toContain('Every convention is a check.');
  });

  it('renders the markdown of a docs page', async () => {
    const html = await renderPage({ pathname: '/docs/brutalway/README/', docs: DOCS });
    expect(html).toMatch(/<h1[^>]*>Title<\/h1>/u);
    expect(html).toContain('Body text');
  });

  it('renders the graph form, waiting for the lazy chunk', async () => {
    const html = await renderPage({ pathname: '/graph/', docs: undefined });
    expect(html).toContain('<form');
  });

  it('renders the not-found message for an unknown pathname', async () => {
    const html = await renderPage({ pathname: '/nope/', docs: undefined });
    expect(html).toContain('does not exist');
  });

  it('renders not-found for a docs pathname without data', async () => {
    const html = await renderPage({ pathname: '/docs/brutalway/README/', docs: undefined });
    expect(html).toContain('does not exist');
    expect(html).not.toContain('Body text');
  });
});
