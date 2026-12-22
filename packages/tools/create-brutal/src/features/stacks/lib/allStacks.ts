import { fastifyStack } from '#src/features/stacks/lib/fastifyStack.ts';
import { nextStack } from '#src/features/stacks/lib/nextStack.ts';
import { packageStack } from '#src/features/stacks/lib/packageStack.ts';
import { reactNativeStack } from '#src/features/stacks/lib/reactNativeStack.ts';
import { viteStack } from '#src/features/stacks/lib/viteStack.ts';
import type { Stack } from '#src/shared/features/stack/StackTypes.ts';

export function allStacks(): Stack[] {
	return [viteStack, nextStack, reactNativeStack, fastifyStack, packageStack];
}
