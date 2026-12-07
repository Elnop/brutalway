import type { Route } from '#src/features/cli/CliTypes.ts';

export function sameOriginOnly(route: Route): Route {
  return async (request, response, url) => {
    const site = request.headers['sec-fetch-site'];
    const { origin, host } = request.headers;
    const crossSite = site !== undefined && site !== 'same-origin' && site !== 'none';
    if (crossSite || (origin !== undefined && origin !== `http://${host}`)) {
      response.writeHead(403).end();
      return;
    }
    await route(request, response, url);
  };
}
