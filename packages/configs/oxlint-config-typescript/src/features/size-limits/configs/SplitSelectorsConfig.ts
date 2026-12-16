const STRING = ':matches(Literal[raw=/^["\']/], TemplateLiteral[expressions.length=0])';
const LEFT_LITERAL = "[left.right.type='Literal'][left.right.raw=/^[\"']/]";
const LEFT_TEMPLATE = "[left.right.type='TemplateLiteral'][left.right.expressions.length=0]";
const LEFT_STRING = `:matches(${LEFT_LITERAL}, ${LEFT_TEMPLATE})`;
const LEFT_SUM = "BinaryExpression[operator='+'][left.type='BinaryExpression'][left.operator='+']";
const SPLIT_STRING = 'Write a long text as one literal: do not cut it into pieces joined with +.';
const JOINED_STRINGS =
	"CallExpression > MemberExpression.callee[property.name='join'] > ArrayExpression.object";
const JOINED_STRINGS_MESSAGE =
	'Do not join an array of string literals: put the text in a .json or .md file, or shorten it.';

export const SPLIT_SELECTORS = [
	{
		selector: `BinaryExpression[operator='+']:has(> ${STRING}.left):has(> ${STRING}.right)`,
		message: SPLIT_STRING,
	},
	{
		selector: `${LEFT_SUM}${LEFT_STRING}:has(> ${STRING}.right)`,
		message: SPLIT_STRING,
	},
	{
		selector: `${JOINED_STRINGS}:has(> ${STRING}:nth-child(2)):not(:has(> :not(${STRING})))`,
		message: JOINED_STRINGS_MESSAGE,
	},
	{
		selector: 'TemplateElement[value.raw=/\\\\\\n/]',
		message: 'Do not end a line with a backslash inside a template literal.',
	},
];
