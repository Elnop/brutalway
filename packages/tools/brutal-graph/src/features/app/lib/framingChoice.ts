import type { DrawingContent, ExportContent } from '#src/features/app/AppTypes.ts';

export function framingChoice(content: ExportContent | DrawingContent): boolean {
  return 'model' in content;
}
