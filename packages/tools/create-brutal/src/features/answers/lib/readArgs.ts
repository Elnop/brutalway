import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import type { ParseArgsOptionsConfig } from 'node:util';
import type { CliArgs, Preset } from '#src/features/answers/CliTypes.ts';
import { isPresetName } from '#src/features/answers/lib/isPresetName.ts';
import { isRecord } from '#src/shared/features/is-record/isRecord.ts';
import { stackAnswers, stackOptionsConfig } from '#src/features/answers/lib/stackOptionArgs.ts';
import type { AnswerValue, Answers, Stack } from '#src/shared/features/stack/StackTypes.ts';

const BASE_OPTIONS: ParseArgsOptionsConfig = {
	stack: { type: 'string' },
	preset: { type: 'string' },
	yes: { type: 'boolean', short: 'y' },
	local: { type: 'boolean' },
	help: { type: 'boolean', short: 'h' },
	git: { type: 'boolean' },
	install: { type: 'boolean' },
};

function answerEntries(value: unknown): Answers {
	if (!isRecord(value)) return {};
	return Object.fromEntries(
		Object.entries(value).filter(
			(entry): entry is [string, AnswerValue] =>
				typeof entry[1] === 'boolean' || typeof entry[1] === 'string',
		),
	);
}

function readPreset(path: unknown, chosen: Stack | undefined): Preset {
	if (typeof path !== 'string') return { options: {} };
	if (isPresetName(path)) return { options: chosen?.presets[path] ?? {} };
	const parsed: unknown = JSON.parse(readFileSync(path, 'utf8'));
	if (!isRecord(parsed)) throw new Error(`${path} is not a JSON object`);
	const { stack, git, install } = parsed;
	return {
		...(typeof stack === 'string' ? { stack } : {}),
		...(typeof git === 'boolean' ? { git } : {}),
		...(typeof install === 'boolean' ? { install } : {}),
		options: answerEntries(parsed['options']),
	};
}

function optionalBoolean(value: unknown, fallback: boolean | undefined): boolean | undefined {
	return typeof value === 'boolean' ? value : fallback;
}

export function readArgs(argv: string[], stack: Stack | undefined): CliArgs {
	const { values, positionals } = parseArgs({
		args: argv,
		options: { ...BASE_OPTIONS, ...stackOptionsConfig(stack) },
		allowPositionals: true,
		allowNegative: true,
		strict: stack !== undefined,
	});
	const preset = readPreset(values['preset'], stack);
	const stackId = values['stack'];
	const presetGiven = values['preset'];
	return {
		dir: positionals[0],
		preset: typeof presetGiven === 'string' ? presetGiven : undefined,
		stack: typeof stackId === 'string' ? stackId : preset.stack,
		yes: values['yes'] === true,
		local: values['local'] === true,
		help: values['help'] === true,
		git: optionalBoolean(values['git'], preset.git),
		install: optionalBoolean(values['install'], preset.install),
		options: stackAnswers(values, stack, preset.options),
	};
}
