import type { HotState, ViewCodec } from '#src/features/app/AppTypes.ts';
import { hotCodec } from '#src/features/app/lib/hotCodec.ts';

export function hotCodecOf(): ViewCodec<HotState> {
  return hotCodec();
}
