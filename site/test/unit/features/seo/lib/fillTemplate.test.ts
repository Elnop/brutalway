import { describe, expect, it } from 'vitest';
import { fillTemplate } from '@/features/seo/lib/fillTemplate.ts';

const TEMPLATE = '<div id="root"><!--app--></div><!--page-data--><script src="/main.js"></script>';

const DATA_SCRIPT = '<script type="application/json" id="page-data">{"a":1}</script>';
const MAIN_SCRIPT = '<script src="/main.js"></script>';

describe('fillTemplate', () => {
  it('puts the app markup and the page data script in their placeholders', () => {
    const html = fillTemplate(TEMPLATE, { app: '<p>Hello</p>', pageData: '{"a":1}' });
    expect(html).toBe(`<div id="root"><p>Hello</p></div>${DATA_SCRIPT}${MAIN_SCRIPT}`);
  });

  it('emits no script when there is no page data', () => {
    const html = fillTemplate(TEMPLATE, { app: '<p>Hello</p>', pageData: '' });
    expect(html).toBe('<div id="root"><p>Hello</p></div><script src="/main.js"></script>');
  });

  it('inserts replacement patterns literally', () => {
    const html = fillTemplate(TEMPLATE, { app: "<p>$& $' $1 $$</p>", pageData: '' });
    expect(html).toContain("<p>$& $' $1 $$</p>");
  });

  it('names the placeholder that is missing', () => {
    expect(() => fillTemplate('<div></div><!--page-data-->', { app: '', pageData: '' })).toThrow(
      '<!--app-->',
    );
    expect(() => fillTemplate('<div><!--app--></div>', { app: '', pageData: '' })).toThrow(
      '<!--page-data-->',
    );
  });
});
