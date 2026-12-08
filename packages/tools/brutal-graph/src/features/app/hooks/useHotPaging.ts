import { useState } from 'react';
import { HOT_PAGE } from '#src/features/app/configs/AppConfig.ts';
import type { HotPaging } from '#src/features/app/AppTypes.ts';
import { pageSize } from '#src/features/app/lib/hotRows.ts';

export function useHotPaging(position: number): HotPaging {
  const [shown, setShown] = useState(HOT_PAGE);
  const visible = pageSize(shown, position);
  return { visible, onMore: () => setShown(visible + HOT_PAGE) };
}
