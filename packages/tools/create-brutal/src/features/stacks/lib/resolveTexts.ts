import { readText } from '#src/features/stacks/lib/readText.ts';
import type { StackChange } from '#src/shared/features/stack/StackTypes.ts';

export function resolveTexts(changes: StackChange[]): StackChange[] {
	const text = JSON.stringify(changes).replaceAll(
		/\{\{text:([\w/.-]+)\}\}/gu,
		(_token, name: string) => JSON.stringify(readText(name)).slice(1, -1),
	);
	const resolved: StackChange[] = JSON.parse(text);
	return resolved;
}
