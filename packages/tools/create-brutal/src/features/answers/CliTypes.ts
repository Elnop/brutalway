import type { AnswerValue, Answers, StackOption } from '#src/shared/features/stack/StackTypes.ts';

export type CliArgs = {
	dir: string | undefined;
	stack: string | undefined;
	preset: string | undefined;
	yes: boolean;
	local: boolean;
	help: boolean;
	git: boolean | undefined;
	install: boolean | undefined;
	options: Answers;
};

export type Preset = { stack?: string; git?: boolean; install?: boolean; options: Answers };

export type AskOption = (option: StackOption, allowed: AnswerValue[]) => Promise<AnswerValue>;

export type Notify = (message: string) => void;

export type Resolution = {
	options: StackOption[];
	ask: AskOption | undefined;
	notify: Notify | undefined;
};
