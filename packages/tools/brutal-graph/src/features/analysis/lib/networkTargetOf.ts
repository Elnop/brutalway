import {
  PLACEHOLDER_CLOSE,
  PLACEHOLDER_OPEN,
} from '#src/features/analysis/configs/ExternalsConfig.ts';
import type { NetworkTarget } from '#src/features/analysis/types/ImportsTypes.ts';

const ABSOLUTE_URL = /^(?:https?:)?\/\/([^/?#\uE000]+)([/?#].*)?$/isu;
const QUERY_OR_FRAGMENT = /[?#].*$/isu;
const PLACEHOLDER = new RegExp(
  `${PLACEHOLDER_OPEN}([^${PLACEHOLDER_CLOSE}]*)${PLACEHOLDER_CLOSE}`,
  'gu',
);

function pathOf(rest: string | undefined): string {
  const path = (rest ?? '').replace(QUERY_OR_FRAGMENT, '');
  return path === '' ? '/' : path;
}

function hostOf(authority: string): string {
  return authority.slice(authority.lastIndexOf('@') + 1).toLowerCase();
}

function withPlaceholders(path: string): string {
  return path.replaceAll(PLACEHOLDER, ':$1');
}

function sameOriginTarget(text: string): NetworkTarget | null {
  const path = pathOf(text);
  const [, firstSegment = ''] = path.split('/');
  if (firstSegment.includes(PLACEHOLDER_OPEN)) {
    return null;
  }
  return {
    name: firstSegment === '' ? '/' : `/${firstSegment}`,
    path: withPlaceholders(path),
    scope: 'same-origin',
  };
}

export function networkTargetOf(text: string | null): NetworkTarget | null {
  if (text === null) {
    return null;
  }
  const absolute = ABSOLUTE_URL.exec(text);
  if (absolute !== null) {
    const host = hostOf(absolute[1] ?? '');
    return host === ''
      ? null
      : { name: host, path: withPlaceholders(pathOf(absolute[2])), scope: 'remote' };
  }
  return text.startsWith('/') && !text.startsWith('//') ? sameOriginTarget(text) : null;
}
