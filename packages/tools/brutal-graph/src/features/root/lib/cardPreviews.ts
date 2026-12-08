import type { EntryPoint, PreviewProps, Previewable } from '#src/features/root/RootTypes.ts';

export function cardPreviews<Preview>(
  entries: EntryPoint[],
  views: Array<Previewable<Preview>>,
  props: PreviewProps,
): Record<string, Preview> {
  const previews = new Map(views.map((view) => [view.id, view.preview]));
  return Object.fromEntries(
    entries.flatMap((entry) => {
      const preview = previews.get(entry.view);
      const plain = Object.keys(entry.state).length === 0;
      return preview === undefined || !plain ? [] : [[entry.id, preview(props)]];
    }),
  );
}
