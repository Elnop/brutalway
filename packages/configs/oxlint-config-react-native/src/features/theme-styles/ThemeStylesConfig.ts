import type { DummyRuleMap, OxlintOverride } from 'oxlint';
import messages from '#src/messages.json' with { type: 'json' };

const STYLE_SHEET =
  "CallExpression[callee.object.name='StyleSheet'][callee.property.name='create']";
const STYLE_ATTRIBUTE = 'JSXAttribute[name.name=/^style$|Style$/u]';
const SIZE_KEY_PATTERNS = [
  '(margin|padding|inset)(Top|Bottom|Left|Right|Start|End|Horizontal|Vertical)?',
  'gap|rowGap|columnGap|top|bottom|left|right|start|end',
  '(min|max)?(Width|Height)|width|height',
  'flexBasis|fontSize|lineHeight|letterSpacing',
  'border(Top|Bottom|Left|Right|Start|End)?Width',
  'border(Top|Bottom)?(Left|Right|Start|End)?Radius',
  'outlineWidth|outlineOffset',
];
const SIZE_KEYS = `/^(${SIZE_KEY_PATTERNS.join('|')})$/u`;
const SIZE_PROPERTY = `${STYLE_SHEET} Property[key.name=${SIZE_KEYS}]`;
const SHADOW_PROPERTY = `${STYLE_SHEET} Property[key.name=/^(boxShadow|textShadow)$/u]`;
const WEIGHT_PROPERTY = `${STYLE_SHEET} Property[key.name='fontWeight']`;
const LITERAL_OR_TEMPLATE = ':matches(Literal, TemplateLiteral)';
const NUMBER = 'Literal[raw=/^[0-9.]/u]';

export const themeStylesRules: DummyRuleMap = {
  'theme-styles/no-restricted-syntax': [
    'error',
    {
      selector: `${WEIGHT_PROPERTY} > ${LITERAL_OR_TEMPLATE}`,
      message: messages.fontWeight,
    },
    {
      selector: `${SIZE_PROPERTY} > :matches(${NUMBER}:not([raw='0']), UnaryExpression)`,
      message: messages.size,
    },
    {
      selector: `${STYLE_SHEET} Property[key.name='fontFamily'] > Literal`,
      message: messages.fontFamily,
    },
    {
      selector: `${SHADOW_PROPERTY} > :matches(Literal[value!='none'], TemplateLiteral)`,
      message: messages.shadow,
    },
    {
      selector: `${STYLE_ATTRIBUTE} ObjectExpression`,
      message: messages.inlineStyle,
    },
  ],
};

export const themeStylesOverrides: OxlintOverride[] = [
  {
    files: ['**/*ThemeConfig.ts'],
    rules: {
      'theme-styles/no-restricted-syntax': 'off',
      'theme-colors/no-restricted-syntax': 'off',
    },
  },
];
