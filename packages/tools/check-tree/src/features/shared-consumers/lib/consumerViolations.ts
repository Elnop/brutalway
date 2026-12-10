import {
  DOMAIN_SLOT_OF_OWNER,
  SLOT_OF_OWNER,
} from '#src/features/shared-consumers/SharedConsumersConfig.ts';
import { checkedPaths } from '#src/shared/features/checked-paths/checkedPaths.ts';
import { consumerSlots } from '#src/features/shared-consumers/lib/consumerSlots.ts';
import { sharedFeatureOf } from '#src/features/shared-consumers/lib/sharedFeatureOf.ts';
import type { ImportedModule } from '#src/shared/features/imported-modules/ImportedModuleTypes.ts';
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';
import type { Violation } from '#src/shared/features/violations/ViolationTypes.ts';

function violationMessage(path: string, owner: string, slot: string, shown: (p: string) => string) {
  if (slot === owner) {
    return fillMessage('sharedConsumers.ownerOnly', { path, owner: shown(owner) });
  }
  const values = { path, slot: shown(slot) };
  if (DOMAIN_SLOT_OF_OWNER.test(slot.slice(owner.length + 1))) {
    return fillMessage('sharedConsumers.domainOnly', values);
  }
  return fillMessage('sharedConsumers.slotOnly', values);
}

export function consumerViolations(
  checkedFolder: string,
  modules: readonly ImportedModule[],
  platforms?: readonly string[],
): Violation[] {
  const { root, shown } = checkedPaths(checkedFolder);
  const slots = consumerSlots(modules, platforms, root);
  return modules.flatMap(({ source }) => {
    const sharedFeature = sharedFeatureOf(root, source);
    if (sharedFeature === undefined || !source.startsWith(`${root}/`)) {
      return [];
    }
    const [slot, ...others] = slots(source, sharedFeature);
    if (slot === undefined || others.length > 0) return [];
    if (sharedFeature.owner === root && !SLOT_OF_OWNER.test(slot.slice(root.length + 1))) {
      return [];
    }
    const path = shown(source);
    const message = violationMessage(path, sharedFeature.owner, slot, shown);
    return [{ rule: 'single-consumer', path, message }];
  });
}
