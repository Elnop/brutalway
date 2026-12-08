import { START_VIEW } from '#src/features/app/configs/AppConfig.ts';
import type { ExportContent, ExportSource, PaintDom } from '#src/features/app/AppTypes.ts';
import { parseStageMatrix } from '#src/features/app/lib/parseStageMatrix.ts';

type SourceContent = Pick<ExportContent, 'model' | 'legend'>;

export function exportSource<E>(
  dom: PaintDom<E>,
  root: E,
  content: SourceContent,
): ExportSource<E> | null {
  const section = dom.all(root, '.bg-graph')[0];
  const viewport = section === undefined ? undefined : dom.all(section, '.bg-viewport')[0];
  const stage = section === undefined ? undefined : dom.all(section, '.bg-stage')[0];
  if (section === undefined || viewport === undefined || stage === undefined) {
    return null;
  }
  return {
    ...content,
    section,
    viewport: { w: dom.clipWidth(viewport), h: dom.clipHeight(viewport) },
    view: parseStageMatrix(dom.style(stage, 'transform')) ?? START_VIEW,
  };
}
