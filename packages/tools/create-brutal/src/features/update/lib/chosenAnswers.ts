import type { StartState, UpdateArgs, UpdateTools } from '#src/features/update/UpdateTypes.ts';
import type { Answers } from '#src/shared/features/stack/StackTypes.ts';

function asksWhatToChange(
	command: 'update' | 'check',
	args: UpdateArgs,
	start: StartState,
): boolean {
	if (command !== 'update' || start.attach || args.yes) return false;
	if (args.to !== undefined || Object.keys(args.set).length > 0) return false;
	return process.stdin.isTTY && process.stdout.isTTY;
}

export async function chosenAnswers(
	command: 'update' | 'check',
	args: UpdateArgs,
	start: StartState,
	tools: UpdateTools,
): Promise<Answers> {
	if (!asksWhatToChange(command, args, start)) return args.set;
	return tools.askChanges(start.state.stack, start.state.options);
}
