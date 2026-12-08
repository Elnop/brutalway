import { useRef } from 'react';
import type { DrawingContent } from '#src/features/app/AppTypes.ts';
import type { ExportBinding } from '#src/features/app/components/ComponentTypes.ts';
import { useExportMenu } from '#src/features/app/hooks/useExportMenu.ts';

export function useDrawingExport(content: DrawingContent): ExportBinding {
  const root = useRef<HTMLDivElement>(null);
  const menu = useExportMenu({ root, content });
  return { menu, root };
}
