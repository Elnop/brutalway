import { useContext, useMemo, useSyncExternalStore } from 'react';
import { directoryPathname } from '@/shared/features/location/directoryPathname.ts';
import { ServerPathnameContext } from '@/shared/features/location/ServerPathnameConfig.ts';

type LocationParts = { pathname: string; search: string; hash: string };

function subscribe(onChange: () => void): () => void {
  window.addEventListener('popstate', onChange);
  window.addEventListener('hashchange', onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener('hashchange', onChange);
  };
}

function readLocation(): string {
  const { pathname, search, hash } = window.location;
  return `${directoryPathname(pathname)}${search}${hash}`;
}

function splitLocation(snapshot: string): LocationParts {
  const hashStart = snapshot.indexOf('#');
  const beforeHash = hashStart === -1 ? snapshot : snapshot.slice(0, hashStart);
  const searchStart = beforeHash.indexOf('?');
  return {
    pathname: searchStart === -1 ? beforeHash : beforeHash.slice(0, searchStart),
    search: searchStart === -1 ? '' : beforeHash.slice(searchStart),
    hash: hashStart === -1 ? '' : snapshot.slice(hashStart),
  };
}

export function useLocation(): LocationParts {
  const serverPathname = useContext(ServerPathnameContext);
  const snapshot = useSyncExternalStore(subscribe, readLocation, () => serverPathname);
  return useMemo(() => splitLocation(snapshot), [snapshot]);
}
