import type { StackOption } from '#src/shared/features/stack/StackTypes.ts';

const BRUTAL_FUNCTION = '25 lines, 3 nesting levels, 4 parameters, 5 variables';
const RIGOROUS_FUNCTION = '50 lines, 4 nesting levels, 4 parameters';

export const LEVEL_OPTION: StackOption = {
	id: 'level',
	message: 'How strict should the lint be?',
	default: 'brutal',
	values: [
		{ id: 'permissive', label: 'Permissive: architecture, dead code and bug rules, no size limit' },
		{
			id: 'rigorous',
			label: `Rigorous: ${RIGOROUS_FUNCTION} per function, 300 lines per file, 120 columns`,
		},
		{
			id: 'brutal',
			label: `Brutal: ${BRUTAL_FUNCTION} per function, 5 functions per file, 100 columns`,
		},
	],
	independent: true,
};
