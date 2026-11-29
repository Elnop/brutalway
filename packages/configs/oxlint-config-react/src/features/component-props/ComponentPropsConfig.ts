import type { OxlintOverride } from 'oxlint';

const COMPONENT_PROPS_MESSAGE =
  'A component types its props with a named type called after it: ComponentProps.';

const CAPITALIZED = '[id.name=/^[A-Z]/]';
const ARROW_OR_FUNCTION = ':matches(ArrowFunctionExpression, FunctionExpression)';
const FUNCTION_COMPONENT = `FunctionDeclaration${CAPITALIZED}`;
const VARIABLE_COMPONENT = `VariableDeclarator${CAPITALIZED} > ${ARROW_OR_FUNCTION}`;
const COMPONENT_FUNCTION = `:matches(${FUNCTION_COMPONENT}, ${VARIABLE_COMPONENT})`;
const COMPONENT_PARAMS = `${COMPONENT_FUNCTION} > :matches(ObjectPattern, Identifier).params`;
const PARAM_TYPE = `${COMPONENT_PARAMS} > TSTypeAnnotation`;
const PARAM_TYPE_NAME = `${PARAM_TYPE} > TSTypeReference > Identifier.typeName`;

const COMPONENT_PROPS = [
  { selector: `${COMPONENT_PARAMS}[typeAnnotation=null]`, message: COMPONENT_PROPS_MESSAGE },
  {
    selector: `${PARAM_TYPE} > TSTypeLiteral`,
    message: COMPONENT_PROPS_MESSAGE,
  },
  {
    selector: `${PARAM_TYPE_NAME}[name!=/^[A-Z]\\w*Props$/]`,
    message: COMPONENT_PROPS_MESSAGE,
  },
];

const PROP_TYPE = 'typeAnnotation.typeAnnotation';
const PROPS_ALIAS = 'TSTypeAliasDeclaration[id.name=/Props$/]';
const FUNCTION_PROPS = `${PROPS_ALIAS} TSPropertySignature[${PROP_TYPE}.type="TSFunctionType"]`;

const RETURN_NAME = `${PROP_TYPE}.returnType.typeAnnotation.typeName`;
const LOCAL_JSX_TYPE = `[${RETURN_NAME}.name=/^(ReactNode|ReactElement)$/]`;
const QUALIFIED_JSX_TYPE = `[${RETURN_NAME}.right.name=/^(ReactNode|ReactElement|Element)$/]`;
const RETURNS_JSX = `:matches(${LOCAL_JSX_TYPE}, ${QUALIFIED_JSX_TYPE})`;

const CALLBACK_PROPS = [
  {
    selector: `${FUNCTION_PROPS}[key.name!=/^on[A-Z]/]:not(${RETURNS_JSX})`,
    message: 'A callback prop is named onX: onSelect, onChange.',
  },
  {
    selector: `${FUNCTION_PROPS}${RETURNS_JSX}[key.name!=/^(children|render[A-Z]\\w*)$/]`,
    message: 'A prop that returns JSX is a render prop, named children or renderX: renderItem.',
  },
];

export const componentPropsOverrides: OxlintOverride[] = [
  {
    files: ['**/*.tsx'],
    rules: {
      'component-props/no-restricted-syntax': ['error', ...COMPONENT_PROPS, ...CALLBACK_PROPS],
    },
  },
  {
    files: ['**/*Types.ts'],
    rules: { 'component-props/no-restricted-syntax': ['error', ...CALLBACK_PROPS] },
  },
];
