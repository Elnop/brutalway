import type { ReactElement } from 'react';
import { HOT_NAME_LINE, HOT_SUB_LINE, HOT_TEXT_PAD } from '#src/features/app/configs/AppConfig.ts';
import type { Rect, PathParts } from '#src/features/app/AppTypes.ts';
import { HotText } from '#src/features/app/components/presenters/HotText.tsx';
import { charsFor, clipEnd, clipStart } from '#src/features/app/lib/hotText.ts';
import { isActivationKey } from '#src/features/app/lib/isActivationKey.ts';
import { pathParts } from '#src/features/app/lib/pathParts.ts';
import type { Graph, GraphFile } from '#src/shared/graph-format/GraphTypes.ts';

type HotFileCardProps = {
  graph: Graph;
  file: number;
  rect: Rect;
  className: string;
  tone: string;
  onSelect: (file: number) => void;
};

type HotFileTextsProps = { label: PathParts; rect: Rect };

type HotFileFaceProps = { entry: GraphFile | undefined; rect: Rect; tone: string };

function HotFileTexts({ label, rect }: HotFileTextsProps): ReactElement {
  const chars = charsFor(rect.w);
  const x = rect.x + HOT_TEXT_PAD;
  return (
    <>
      <HotText className="bg-hot-name" x={x} y={rect.y + rect.h * HOT_NAME_LINE}>
        {clipEnd(label.name, chars)}
      </HotText>
      {label.folder !== null && (
        <HotText className="bg-hot-sub" x={x} y={rect.y + rect.h * HOT_SUB_LINE}>
          {clipStart(label.folder, chars)}
        </HotText>
      )}
    </>
  );
}

function HotFileFace({ entry, rect, tone }: HotFileFaceProps): ReactElement {
  return (
    <>
      <rect
        className={`bg-hot-rect bg-role-${entry?.role ?? 'module'} ${tone}`}
        x={rect.x}
        y={rect.y}
        width={rect.w}
        height={rect.h}
      />
      <HotFileTexts label={pathParts(entry?.path ?? '')} rect={rect} />
    </>
  );
}

export function HotFileCard({
  graph,
  file,
  rect,
  className,
  tone,
  onSelect,
}: HotFileCardProps): ReactElement {
  const entry = graph.files[file];
  return (
    <g
      data-file={file}
      role="button"
      tabIndex={0}
      aria-label={entry?.path}
      className={className}
      onClick={() => onSelect(file)}
      onKeyDown={(event) => isActivationKey(event.key) && onSelect(file)}
    >
      <HotFileFace entry={entry} rect={rect} tone={tone} />
    </g>
  );
}
