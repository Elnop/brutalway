import { escapeHtml } from '@/features/seo/lib/escapeHtml.ts';
import { SITE_NAME } from '@/features/seo/SeoConfig.ts';
import { SITE_URL } from '@/shared/features/links/LinksConfig.ts';

export function redirectPage(targetPath: string): string {
  const target = escapeHtml(targetPath);
  return [
    '<!doctype html>',
    '<html lang="en">',
    '  <head>',
    '    <meta charset="UTF-8" />',
    `    <title>Redirecting · ${SITE_NAME}</title>`,
    `    <meta http-equiv="refresh" content="0; url=${target}" />`,
    `    <link rel="canonical" href="${escapeHtml(SITE_URL)}${target}" />`,
    '    <meta name="robots" content="noindex" />',
    '  </head>',
    '  <body>',
    `    <p>This page moved to <a href="${target}">${target}</a>.</p>`,
    '  </body>',
    '</html>',
    '',
  ].join('\n');
}
