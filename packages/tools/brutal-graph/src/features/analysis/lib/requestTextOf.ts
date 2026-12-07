import {
  HOST_OPTION_KEYS,
  PATH_OPTION_KEY,
  PLACEHOLDER_CLOSE,
  PLACEHOLDER_OPEN,
  PORT_OPTION_KEY,
  URL_OPTION_KEY,
} from '#src/features/analysis/configs/ExternalsConfig.ts';
import { optionValueOf } from '#src/features/analysis/lib/optionValueOf.ts';
import { urlTextOf } from '#src/features/analysis/lib/urlTextOf.ts';
import type { Node } from 'oxc-parser';

const DYNAMIC_PATH = `/${PLACEHOLDER_OPEN}path${PLACEHOLDER_CLOSE}`;

function hostTextOf(options: Node): string | null {
  const host = HOST_OPTION_KEYS.map((key) => optionValueOf(options, key)).find(Boolean);
  const hostText = host === undefined || host === null ? null : urlTextOf(host);
  const port = optionValueOf(options, PORT_OPTION_KEY);
  const portText = port?.type === 'Literal' ? `:${String(port.value)}` : '';
  return hostText === null ? null : `${hostText}${portText}`;
}

function pathTextOf(options: Node): string {
  const path = optionValueOf(options, PATH_OPTION_KEY);
  if (path === null) {
    return '/';
  }
  const text = urlTextOf(path) ?? DYNAMIC_PATH;
  return text.startsWith('/') ? text : `/${text}`;
}

export function requestTextOf(options: Node): string | null {
  const url = optionValueOf(options, URL_OPTION_KEY);
  if (url !== null) {
    return urlTextOf(url);
  }
  const host = hostTextOf(options);
  return host === null ? null : `//${host}${pathTextOf(options)}`;
}
