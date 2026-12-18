import { isChoice } from '#src/shared/features/stack/lib/optionValues.ts';
import type { ChoiceOption, Stack, StackOption } from '#src/shared/features/stack/StackTypes.ts';

function otherDefaults(option: ChoiceOption): string {
	const by = option.defaultBy;
	if (by === undefined) return '';
	const others = new Set(Object.values(by.values).filter((value) => value !== option.default));
	return [...others]
		.map((value) => {
			const answers = Object.keys(by.values).filter((answer) => by.values[answer] === value);
			return `, ${value} with --${by.id} ${answers.join('|')}`;
		})
		.join('');
}

function defaultLabel(option: StackOption): string {
	if (isChoice(option)) return `${option.default}${otherDefaults(option)}`;
	return option.default ? 'yes' : 'no';
}

function optionUsage(option: StackOption): string {
	const form = isChoice(option)
		? `--${option.id} ${option.values.map((value) => value.id).join('|')}`
		: `--[no-]${option.id}`;
	return `  ${form.padEnd(36)} default: ${defaultLabel(option)}`;
}

export function usageText(stacks: Stack[]): string {
	return `Usage: npm create brutal@latest [dir] -- [flags]

  --stack <id>       ${stacks.map((stack) => stack.id).join(', ')}
  --preset <name>    recommended, minimal or complete, or a JSON file with stack,
                     options, git and install
  --yes, -y          take the default of every question left
  --no-git           skip git init (the pre-commit hook is dropped)
  --no-install       skip npm install
  --local            copy the templates from this brutal checkout

Each stack option has a flag. A yes/no option takes --<option> or --no-<option>,
an option with several values takes --<option> <value>.

In a project made with create-brutal:

  npx create-brutal@latest update [--to <version>] [--set <option>=<value>] [--yes]
      merge what changed in the template since the project was made; in a terminal,
      without --to, --set or --yes, it asks which recorded answers to change
  npx create-brutal@latest update --from <version> --stack <id> [--set ...]
      the same for a project made before .brutalway.json existed
  npx create-brutal@latest check
      exit with 1 when a newer version changes the project
${stacks.map((stack) => `\n${stack.id}\n${stack.options.map(optionUsage).join('\n')}`).join('\n')}`;
}
