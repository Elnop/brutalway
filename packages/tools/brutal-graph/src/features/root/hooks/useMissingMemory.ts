import { useCallback, useEffect, useState } from 'react';
import { LANDING_FRAGMENT } from '#src/features/root/RootConfig.ts';
import type { MissingRoute, Route } from '#src/features/root/RootTypes.ts';
import { isMissing, rememberedMissing } from '#src/features/root/lib/missingRoute.ts';

type MissingMemory = { remembered: MissingRoute | null; forget: () => void };

export function useMissingMemory(
  route: Route<{ id: string }>,
  replace: (fragment: string) => void,
): MissingMemory {
  const [remembered, setRemembered] = useState<MissingRoute | null>(null);
  useEffect(() => {
    setRemembered((previous) => rememberedMissing(route, previous));
    if (isMissing(route)) {
      replace(LANDING_FRAGMENT);
    }
  }, [route, replace]);
  return { remembered, forget: useCallback(() => setRemembered(null), []) };
}
