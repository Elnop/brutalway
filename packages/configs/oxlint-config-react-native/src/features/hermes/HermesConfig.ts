import type { DummyRuleMap } from 'oxlint';
import messages from '#src/messages.json' with { type: 'json' };

export const hermesRules: DummyRuleMap = {
	'unicorn/no-array-sort': 'off',
	'hermes-builtins/no-restricted-syntax': [
		'error',
		{
			selector: "CallExpression[callee.property.name='toSorted']",
			message: messages.toSorted,
		},
		{
			selector: "CallExpression[callee.object.name='Array'][callee.property.name='fromAsync']",
			message: messages.arrayFromAsync,
		},
	],
};
