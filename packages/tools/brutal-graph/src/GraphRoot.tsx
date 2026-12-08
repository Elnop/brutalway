import { useMemo } from 'react';
import type { ReactElement } from 'react';
import { changesDeclaration } from '#src/changesDeclaration.tsx';
import { cyclesDeclaration } from '#src/cyclesDeclaration.tsx';
import { hotDeclaration } from '#src/hotDeclaration.tsx';
import { simpleDeclaration } from '#src/simpleDeclaration.tsx';
import { preferredItems } from '#src/features/app/lib/preferredItems.ts';
import type { GraphRootProps } from '#src/features/root/components/ComponentTypes.ts';
import { RootContainer } from '#src/features/root/components/orchestrators/RootContainer.tsx';

export function GraphRoot({ sources, ...rest }: GraphRootProps): ReactElement {
  const views = useMemo(
    () => [
      simpleDeclaration(sources),
      changesDeclaration(sources),
      cyclesDeclaration(sources),
      hotDeclaration(sources),
    ],
    [sources],
  );
  return <RootContainer {...rest} views={views} preferredItems={preferredItems} />;
}
