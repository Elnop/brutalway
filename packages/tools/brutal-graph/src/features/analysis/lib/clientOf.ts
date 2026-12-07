import { HTTP_CLIENTS } from '#src/features/analysis/configs/ExternalsConfig.ts';
import type { HttpClient } from '#src/features/analysis/types/ExternalsTypes.ts';
import { NODE_PREFIX } from '#src/shared/graph-format/GraphConfig.ts';

export function clientOf(specifier: string): HttpClient | null {
  const name = specifier.startsWith(NODE_PREFIX) ? specifier.slice(NODE_PREFIX.length) : specifier;
  return Object.hasOwn(HTTP_CLIENTS, name) ? (HTTP_CLIENTS[name] ?? null) : null;
}
