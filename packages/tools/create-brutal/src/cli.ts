#!/usr/bin/env node
import { packageManagerOf } from '#src/shared/features/stack/lib/packageManagerOf.ts';
import { pnpmCommands } from '#src/shared/features/stack/lib/pnpmCommands.ts';
import { existsSync, readdirSync, rmSync } from 'node:fs';
import { basename, resolve } from 'node:path';
import { intro, log, note, outro, spinner } from '@clack/prompts';
import type { CliArgs } from '#src/features/answers/CliTypes.ts';
import { readArgs } from '#src/features/answers/lib/readArgs.ts';
import { resolveAnswers } from '#src/features/answers/lib/resolveAnswers.ts';
import { askOption } from '#src/features/prompts/lib/askOption.ts';
import { askUpdateChanges } from '#src/features/prompts/lib/askUpdateChanges.ts';
import { askYesNo } from '#src/features/prompts/lib/askYesNo.ts';
import { pickDir } from '#src/features/prompts/lib/pickDir.ts';
import { pickPresetAnswers } from '#src/features/prompts/lib/pickPresetAnswers.ts';
import { pickStack } from '#src/features/prompts/lib/pickStack.ts';
import { usageText } from '#src/features/prompts/lib/usageText.ts';
import { scaffoldProject } from '#src/features/scaffolding/lib/scaffoldProject.ts';
import { templateSource } from '#src/features/scaffolding/lib/templateSource.ts';
import type { ScaffoldPlan } from '#src/features/scaffolding/ScaffoldTypes.ts';
import { allStacks } from '#src/features/stacks/lib/allStacks.ts';
import { findStack } from '#src/features/stacks/lib/findStack.ts';
import { runSelfUpdate } from '#src/features/self-update/lib/runSelfUpdate.ts';
import { runUpdateCommand } from '#src/features/update/lib/runUpdateCommand.ts';
import type { UpdateTools } from '#src/features/update/UpdateTypes.ts';
import { ownVersion } from '#src/features/scaffolding/lib/ownVersion.ts';
import { errorMessage } from '#src/shared/features/error-message/errorMessage.ts';

const stacks = allStacks();

async function createProject(dir: string, plan: () => ScaffoldPlan): Promise<void> {
	const existed = existsSync(dir);
	const progress = spinner();
	progress.start('Creating the project');
	try {
		await scaffoldProject(plan(), (message) => progress.message(message));
	} catch (error) {
		progress.error('Failed');
		if (existed) {
			for (const entry of readdirSync(dir)) {
				rmSync(resolve(dir, entry), { recursive: true, force: true });
			}
		} else rmSync(dir, { recursive: true, force: true });
		throw error;
	}
	progress.stop(`Created ${dir}`);
}

type ProjectChoices = Omit<ScaffoldPlan, 'source' | 'projectName'> & { local: boolean };

async function askChoices(argv: string[], first: CliArgs): Promise<ProjectChoices> {
	const dir = await pickDir(first.dir, first.yes);
	const stack = await pickStack(stacks, first.stack, first.yes);
	const args = readArgs(argv, stack);
	const presetOptions = await pickPresetAnswers(args.preset, args.yes, stack);
	const answers = await resolveAnswers(
		stack.options,
		{ ...presetOptions, ...args.options },
		args.yes ? undefined : askOption,
		args.yes ? undefined : (message) => log.info(message),
	);
	return {
		dir,
		stack,
		answers,
		local: args.local,
		git: await askYesNo(args.git, args.yes, 'Run git init?'),
		install: await askYesNo(args.install, args.yes, `Run ${packageManagerOf(answers)} install?`),
	};
}

function nextSteps(choices: ProjectChoices): string {
	const steps = [
		`cd ${choices.dir}`,
		...(choices.install ? [] : ['npm install']),
		...(choices.git ? [] : ['git init && git config core.hooksPath .githooks']),
		...choices.stack.nextSteps(choices.answers),
	].join('\n');
	return packageManagerOf(choices.answers) === 'pnpm' ? pnpmCommands(steps) : steps;
}

function updateTools(): UpdateTools {
	return {
		version: ownVersion(),
		renderCurrent: async (state, dir, local) => {
			const stack = findStack(state.stack);
			const source = templateSource(stack, local);
			const plan = { dir, projectName: state.projectName, stack, answers: state.options, source };
			await scaffoldProject({ ...plan, git: false, install: false }, () => undefined);
		},
		resolveOptions: async (stack, given) =>
			resolveAnswers(findStack(stack).options, given, undefined),
		askChanges: async (stack, recorded) => askUpdateChanges(findStack(stack), recorded),
	};
}

async function main(): Promise<void> {
	const argv = process.argv.slice(2);
	if (await runSelfUpdate(argv, ownVersion())) return;
	const [command] = argv;
	if (command === 'update' || command === 'check') {
		process.exitCode = await runUpdateCommand(command, argv.slice(1), updateTools());
		return;
	}
	const first = readArgs(argv, undefined);
	if (first.help) {
		process.stdout.write(`${usageText(stacks)}\n`);
		return;
	}
	intro('create-brutal');
	const choices = await askChoices(argv, first);
	await createProject(choices.dir, () => ({
		...choices,
		dir: resolve(choices.dir),
		projectName: basename(resolve(choices.dir)),
		source: templateSource(choices.stack, choices.local),
	}));
	note(nextSteps(choices), 'Next steps');
	outro(`Run ${packageManagerOf(choices.answers)} run check before each commit.`);
}

try {
	await main();
} catch (error) {
	log.error(errorMessage(error));
	process.exit(1);
}
