import { describe, expect, it } from 'vitest';
import { fillTemplate } from '@/features/seo/lib/fillTemplate.ts';

const TEMPLATE = [
  '<head><!--legacy-redirect--><!--head--></head>',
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
      legacyScript: '',
    });
    expect(html).toBe(
      `<head><title>T</title></head><div id="root"><p>Hello</p></div>${DATA_SCRIPT}${MAIN_SCRIPT}`,
    );
  });

  it('emits no script when there is no page data', () => {
    const html = fillTemplate(TEMPLATE, {
      head: '',
      app: '<p>Hello</p>',
      pageData: '',
      legacyScript: '',
    });
    expect(html).toBe(
      '<head></head><div id="root"><p>Hello</p></div><script src="/main.js"></script>',
    );
  });

  it('inserts replacement patterns literally', () => {
    const html = fillTemplate(TEMPLATE, {
      head: '',
      app: "<p>$& $' $1 $$</p>",
      pageData: '',
      legacyScript: '',
    });
    expect(html).toContain("<p>$& $' $1 $$</p>");
  });

  it('names the placeholder that is missing', () => {
    expect(() =>
      fillTemplate('<head><!--legacy-redirect--><!--head--></head><div></div><!--page-data-->', {
        head: '',
        app: '',
        pageData: '',
        legacyScript: '',
      }),
    ).toThrow('<!--app-->');
    expect(() =>
      fillTemplate('<head><!--legacy-redirect--><!--head--></head><div><!--app--></div>', {
        head: '',
        app: '',
        pageData: '',
        legacyScript: '',
      }),
    ).toThrow('<!--page-data-->');
  });

  it('fails when the head placeholder is missing', () => {
    expect(() =>
      fillTemplate('<!--legacy-redirect--><div><!--app--></div><!--page-data-->', {
        head: '',
        app: '',
        pageData: '',
        legacyScript: '',
      }),
    ).toThrow('<!--head-->');
  });

  it('inserts the head markup in its placeholder', () => {
    const html = fillTemplate(TEMPLATE, {
      head: '<title>X</title>',
      app: '',
      pageData: '',
      legacyScript: '',
    });
    expect(html).toContain('<head><title>X</title></head>');
  });

  it('puts the legacy script in its placeholder', () => {
    const html = fillTemplate(TEMPLATE, {
      head: '',
      app: '',
      pageData: '',
      legacyScript: '<script>x</script>',
    });
    expect(html).toContain('<head><script>x</script></head>');
  });

  it('fails when the legacy redirect placeholder is missing', () => {
    expect(() =>
      fillTemplate('<head><!--head--></head><div><!--app--></div><!--page-data-->', {
        head: '',
        app: '',
        pageData: '',
        legacyScript: '',
      }),
    ).toThrow('<!--legacy-redirect-->');
  });
});
