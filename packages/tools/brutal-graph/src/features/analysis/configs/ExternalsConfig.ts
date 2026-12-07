import type { HttpClient } from '#src/features/analysis/types/ExternalsTypes.ts';

export const UNKNOWN_TARGET_NAME = '?';
export const FETCH_PACKAGES: string[] = ['node-fetch', 'cross-fetch', 'isomorphic-fetch', 'undici'];
export const BASE_URL_KEYS: string[] = ['baseURL', 'baseUrl', 'prefixUrl'];
export const HOST_OPTION_KEYS: string[] = ['hostname', 'host'];
export const CALL_EDGE_KIND = 'call';
export const HTTP_KIND = 'http';

const REQUEST_METHODS = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options', 'request'];
const NODE_HTTP: HttpClient = {
  callable: ['get', 'request'],
  methods: ['get', 'request'],
  factories: [],
};

export const HTTP_CLIENTS: Record<string, HttpClient> = {
  axios: { callable: ['default'], methods: REQUEST_METHODS, factories: ['create'] },
  ky: { callable: ['default'], methods: REQUEST_METHODS, factories: ['create', 'extend'] },
  got: { callable: ['default', 'got'], methods: REQUEST_METHODS, factories: ['extend'] },
  ofetch: { callable: ['ofetch', '$fetch'], methods: ['raw'], factories: ['create'] },
  http: NODE_HTTP,
  https: NODE_HTTP,
};
export const GLOBAL_FETCH_HOLDERS: string[] = ['globalThis', 'window', 'self'];
export const URL_OPTION_KEY = 'url';
export const PATH_OPTION_KEY = 'path';
export const PORT_OPTION_KEY = 'port';
export const PLACEHOLDER_OPEN = '\uE000';
export const PLACEHOLDER_CLOSE = '\uE001';
