type FakeRoute = { status?: number; headers?: Record<string, string>; body: unknown };

export function fakeGithubFetch(routes: Record<string, FakeRoute>) {
  const calls: string[] = [];
  const signals: Array<AbortSignal | undefined> = [];
  function fetchRoute(url: string, options?: { signal?: AbortSignal }): Promise<Response> {
    calls.push(url);
    signals.push(options?.signal);
    const route = routes[url] ?? { status: 404, body: {} };
    const body = typeof route.body === 'string' ? route.body : JSON.stringify(route.body);
    const init = { status: route.status ?? 200, headers: route.headers ?? {} };
    return Promise.resolve(new Response(body, init));
  }
  return { fetch: fetchRoute, calls, signals };
}
