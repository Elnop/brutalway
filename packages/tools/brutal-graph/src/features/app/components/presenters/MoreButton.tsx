import type { ReactElement } from 'react';
import { HOT_TEXTS } from '#src/features/app/configs/AppConfig.ts';

type MoreButtonProps = { onMore: () => void };

export function MoreButton({ onMore }: MoreButtonProps): ReactElement {
  return (
    <button type="button" className="bg-action bg-hot-more" onClick={onMore}>
      {HOT_TEXTS.more}
    </button>
  );
}
