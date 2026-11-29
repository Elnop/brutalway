import type { DummyRuleMap, OxlintOverride } from 'oxlint';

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

const FROM_THEME =
  'comes from the theme: use a token of the theme object, adding it if it is missing.';

export const themeStylesRules: DummyRuleMap = {
  'theme-styles/no-restricted-syntax': [
    'error',
    {
      selector: `${WEIGHT_PROPERTY} > ${LITERAL_OR_TEMPLATE}`,
      message: 'Use the theme font for each weight: on Android fontWeight drops a custom family.',
    },
    {
      selector: `${SIZE_PROPERTY} > :matches(${NUMBER}:not([raw='0']), UnaryExpression)`,
      message: `A size or a spacing ${FROM_THEME} 0 and percentages stay literal.`,
    },
    {
      selector: `${STYLE_SHEET} Property[key.name='fontFamily'] > Literal`,
      message: `A font ${FROM_THEME}`,
    },
    {
      selector: `${SHADOW_PROPERTY} > :matches(Literal[value!='none'], TemplateLiteral)`,
      message: `A shadow ${FROM_THEME}`,
    },
    {
      selector: `${STYLE_ATTRIBUTE} ObjectExpression`,
      message: 'No inline style object: declare it in StyleSheet.create and pass it as styles.x.',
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
