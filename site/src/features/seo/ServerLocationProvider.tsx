import type { ReactNode } from 'react';
import { LocationProvider } from '@/shared/location/LocationProvider.tsx';

type ServerLocationProviderProps = {
  pathname: string;
  children: ReactNode;
};

export function ServerLocationProvider({ pathname, children }: ServerLocationProviderProps) {
  return <LocationProvider serverPathname={pathname}>{children}</LocationProvider>;
}
