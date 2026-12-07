import type { ReactNode } from 'react';
import { ServerPathnameContext } from '@/shared/location/ServerPathnameConfig.ts';

type LocationProviderProps = {
  serverPathname: string;
  children: ReactNode;
};

export function LocationProvider({ serverPathname, children }: LocationProviderProps) {
  return <ServerPathnameContext value={serverPathname}>{children}</ServerPathnameContext>;
}
