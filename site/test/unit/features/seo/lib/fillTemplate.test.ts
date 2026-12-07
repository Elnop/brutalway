import { describe, expect, it } from 'vitest';
import { fillTemplate } from '@/features/seo/lib/fillTemplate.ts';

const TEMPLATE = [
  '<head><!--head--></head>',
  '<div id="root"><!--app--></div>',
  '<!--page-data-->',
  '<script src="/main.js"></script>',
].join('');

const DATA_SCRIPT = '<script type="application/json" id="page-data">{"a":1}</script>';
const MAIN_SCRIPT = '<script src="/main.js"></script>';

describe('fillTemplate', () => {
  it('puts the app markup and the page data script in their placeholders', () => {
    const html = fillTemplate(TEMPLATE, {
      head: '<title>T</title>',
      app: '<p>Hello</p>',
      pageData: '{"a":1}',
    });
    expect(html).toBe(
      `<head><title>T</title></head><div id="root"><p>Hello</p></div>${DATA_SCRIPT}${MAIN_SCRIPT}`,
    );
  });

  it('emits no script when there is no page data', () => {
    const html = fillTemplate(TEMPLATE, { head: '', app: '<p>Hello</p>', pageData: '' });
    expect(html).toBe(
      '<head></head><div id="root"><p>Hello</p></div><script src="/main.js"></script>',
    );
  });

  it('inserts replacement patterns literally', () => {
    const html = fillTemplate(TEMPLATE, { head: '', app: "<p>$& $' $1 $$</p>", pageData: '' });
    expect(html).toContain("<p>$& $' $1 $$</p>");
  });

  it('names the placeholder that is missing', () => {
    expect(() =>
      fillTemplate('<head><!--head--></head><div></div><!--page-data-->', {
        head: '',
        app: '',
        pageData: '',
      }),
    ).toThrow('<!--app-->');
    expect(() =>
      fillTemplate('<head><!--head--></head><div><!--app--></div>', {
        head: '',
        app: '',
        pageData: '',
      }),
    ).toThrow('<!--page-data-->');
  });

  it('fails when the head placeholder is missing', () => {
    expect(() =>
      fillTemplate('<div><!--app--></div><!--page-data-->', { head: '', app: '', pageData: '' }),
    ).toThrow('<!--head-->');
  });

  it('inserts the head markup in its placeholder', () => {
    const html = fillTemplate(TEMPLATE, { head: '<title>X</title>', app: '', pageData: '' });
    expect(html).toContain('<head><title>X</title></head>');
  });
});
