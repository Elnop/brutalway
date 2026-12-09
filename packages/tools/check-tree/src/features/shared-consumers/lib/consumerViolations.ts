import {
  DOMAIN_SLOT_OF_OWNER,
  SLOT_OF_OWNER,
} from '#src/features/shared-consumers/SharedConsumersConfig.ts';
import { checkedPaths } from '#src/features/shared-consumers/lib/checkedPaths.ts';
import { consumerSlots } from '#src/features/shared-consumers/lib/consumerSlots.ts';
import { sharedFeatureOf } from '#src/features/shared-consumers/lib/sharedFeatureOf.ts';
import type { ImportedModule } from '#src/features/shared-consumers/SharedConsumersTypes.ts';
import { fillMessage } from '#src/shared/messages/fillMessage.ts';
import type { Violation } from '#src/shared/violations/ViolationTypes.ts';

function violationKey(owner: string, slot: string): string {
  if (slot === owner) return 'sharedConsumers.ownerOnly';
  if (DOMAIN_SLOT_OF_OWNER.test(slot.slice(owner.length + 1))) return 'sharedConsumers.domainOnly';
  return 'sharedConsumers.slotOnly';
}

export function consumerViolations(
  checkedFolder: string,
  modules: readonly ImportedModule[],
  platforms?: readonly string[],
): Violation[] {
  const { root, shown } = checkedPaths(checkedFolder);
  const slots = consumerSlots(modules, platforms);
  return modules.flatMap(({ source }) => {
    const sharedFeature = sharedFeatureOf(source);
    if (sharedFeature === undefined || !source.startsWith(`${root}/`)) {
      return [];
    }
    const [slot, ...others] = slots(source, sharedFeature);
    if (slot === undefined || others.length > 0) return [];
    if (sharedFeature.owner === root && !SLOT_OF_OWNER.test(slot.slice(root.length + 1))) {
      return [];
    }
    const path = shown(source);
    const key = violationKey(sharedFeature.owner, slot);
    const message = fillMessage(key, {
      path,
      owner: shown(sharedFeature.owner),
      slot: shown(slot),
    });
    return [{ rule: 'single-consumer', path, message }];
  });
}
