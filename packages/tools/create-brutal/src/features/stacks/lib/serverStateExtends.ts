import type { StackChange } from '#src/shared/features/stack/StackTypes.ts';

const PRINT_WIDTH = 100;

const LOOKS = [
	{ when: { styling: 'css' }, configs: [] },
	{ when: { styling: 'css-modules' }, configs: [] },
	{ when: { styling: 'tailwind', ui: 'none' }, configs: ['tailwindPreset'] },
	{ when: { styling: 'tailwind', ui: 'shadcn' }, configs: ['shadcnPreset', 'tailwindPreset'] },
];

const LANGUAGES = [
	{ when: { i18n: ['en', 'en-fr'] }, configs: ['i18nextPreset'] },
	{ when: { i18n: 'none' }, configs: [] },
];

const LEVELS = [
	{ when: { level: 'brutal' }, configs: ['typescriptPreset()'] },
	{ when: { level: 'rigorous' }, configs: ["typescriptPreset('rigorous')"] },
	{ when: { level: 'permissive' }, configs: ["typescriptPreset('permissive')"] },
];

type Variant = { when: StackChange['when']; configs: string[] };

type Head = { preset: string; serverState: string[]; looks?: Variant[] };

type Choice = {
	forms: boolean;
	serverState: boolean;
	unitTests: boolean;
	look: Variant;
	languages: Variant;
	level: Variant;
	when: StackChange['when'];
};

function configsOf(head: Head, choice: Choice): string[] {
	const { forms, look, languages, level } = choice;
	return [
		...level.configs,
		head.preset,
		...(forms ? ['reactHookFormPreset'] : []),
		...(choice.serverState ? head.serverState : []),
		...look.configs,
		...languages.configs,
		...(choice.unitTests ? ['testingPreset'] : []),
	];
}

function extendsChange(head: Head, choice: Choice): StackChange[] {
	const configs = configsOf(head, choice);
	const line = `extends: [${configs.join(', ')}],`;
	if (`  ${line}`.length <= PRINT_WIDTH) return [];
	const wrapped = `extends: [\n${configs.map((config) => `\t\t${config},\n`).join('')}\t],`;
	return [
		{
			when: choice.when,
			edits: [{ file: 'oxlint.config.ts', replace: line, with: wrapped }],
		},
	];
}

const BOOLEANS = [true, false];

function choicesOf(head: Head): Choice[] {
	const looks = head.looks ?? LOOKS;
	const bases = BOOLEANS.flatMap((forms) =>
		BOOLEANS.flatMap((serverState) =>
			BOOLEANS.map((unitTests) => ({ forms, serverState, unitTests })),
		),
	);
	return bases.flatMap((base) => looks.flatMap((look) => crossLanguagesAndLevels(base, look)));
}

function crossLanguagesAndLevels(
	base: Pick<Choice, 'forms' | 'serverState' | 'unitTests'>,
	look: Variant,
) {
	return LANGUAGES.flatMap((languages) =>
		LEVELS.map((level) => ({
			...base,
			look,
			languages,
			level,
			when: {
				'server-state': base.serverState,
				forms: base.forms,
				'unit-tests': base.unitTests,
				...look.when,
				...languages.when,
				...level.when,
			},
		})),
	);
}

export function serverStateExtends(head: Head): StackChange[] {
	return choicesOf(head).flatMap((choice) => extendsChange(head, choice));
}
