import type { Route } from '#src/features/cli/CliTypes.ts';

export function sameOriginOnly(route: Route): Route {
  return async (request, response, url) => {
    const site = request.headers['sec-fetch-site'];
    if (site !== undefined && site !== 'same-origin' && site !== 'none') {
      response.writeHead(403).end();
      return;
    }
    await route(request, response, url);
  };
}
