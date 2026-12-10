import { SECTION_HOME_ROUTES } from '@/shared/features/links/LinksConfig.ts';

export function sectionHomeRoute(sectionRoute: string, builtUrls: Set<string>): string {
  const home = SECTION_HOME_ROUTES[sectionRoute];
  if (home === undefined || !builtUrls.has(home)) {
    throw new Error(`The home page ${home ?? ''} of ${sectionRoute} is not a built page.`);
  }
  return home;
}
