import { allStacks } from '#src/features/stacks/lib/allStacks.ts';
import type { Stack } from '#src/shared/features/stack/StackTypes.ts';

export function findStack(id: string): Stack {
	const stack = allStacks().find((candidate) => candidate.id === id);
	if (stack !== undefined) return stack;
	throw new Error(
		`no stack ${id}: ${allStacks()
			.map((known) => known.id)
			.join(', ')}`,
	);
}
