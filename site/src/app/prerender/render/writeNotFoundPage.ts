import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pageMeta } from '@/features/seo/lib/pageMeta.ts';
import { renderHead } from '@/features/seo/lib/renderHead.ts';
import { fillTemplate } from '@/features/seo/lib/fillTemplate.ts';
import { renderPage } from '@/app/prerender/render/renderPage.tsx';

const NOT_FOUND_PATHNAME = '/404.html';

export async function writeNotFoundPage(distDirectory: string, template: string): Promise<void> {
  const app = await renderPage({ pathname: NOT_FOUND_PATHNAME, docs: undefined });
  const head = renderHead(
    pageMeta({ kind: 'not-found', urlPath: NOT_FOUND_PATHNAME }, undefined, undefined),
  );
  const html = fillTemplate(template, { head, app, pageData: '', legacyScript: '' });
  await writeFile(join(distDirectory, '404.html'), html);
}
