import type { HttpClient } from '#src/features/analysis/types/ExternalsTypes.ts';

export const UNKNOWN_TARGET_NAME = 'unknown';
export const CALL_EDGE_KIND = 'call';
export const HTTP_KIND = 'http';

const REQUEST_METHODS = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options', 'request'];
const NODE_HTTP: HttpClient = { callable: ['get', 'request'], methods: ['get', 'request'] };

export const HTTP_CLIENTS: Record<string, HttpClient> = {
  axios: { callable: ['default'], methods: REQUEST_METHODS },
  ky: { callable: ['default'], methods: REQUEST_METHODS },
  got: { callable: ['default', 'got'], methods: REQUEST_METHODS },
  ofetch: { callable: ['ofetch', '$fetch'], methods: ['raw'] },
  http: NODE_HTTP,
  https: NODE_HTTP,
};
export const GLOBAL_FETCH_HOLDERS: string[] = ['globalThis', 'window', 'self'];
export const URL_OPTION_KEY = 'url';
export const PLACEHOLDER_OPEN = '\uE000';
export const PLACEHOLDER_CLOSE = '\uE001';
