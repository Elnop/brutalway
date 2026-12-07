import {
  CALL_EDGE_KIND,
  HTTP_KIND,
  UNKNOWN_TARGET_NAME,
} from '#src/features/analysis/configs/ExternalsConfig.ts';
import type { ExternalUse } from '#src/features/analysis/types/ExternalsTypes.ts';
import type { RawCall } from '#src/features/analysis/types/ImportsTypes.ts';
import type { ExternalLocation } from '#src/shared/graph-format/GraphTypes.ts';

export function externalUseOfCall(
  call: RawCall,
  locate: (offset: number) => ExternalLocation,
): ExternalUse {
  const location = locate(call.offset);
  if (call.target === null) {
    return {
      kind: HTTP_KIND,
      name: UNKNOWN_TARGET_NAME,
      edgeKind: CALL_EDGE_KIND,
      scope: 'unknown',
      location,
    };
  }
  return {
    kind: HTTP_KIND,
    name: call.target.name,
    edgeKind: CALL_EDGE_KIND,
    scope: call.target.scope,
    location: { ...location, target: call.target.path },
  };
}
