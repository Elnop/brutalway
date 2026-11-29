import type { DummyRuleMap } from 'oxlint';
import { CSS_COLOR_NAMES } from '#src/features/theme-colors/configs/ColorNamesConfig.ts';

const COLOR_VALUE = '/^(#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$|(rgba?|hsla?)\\()/u';
const COLOR_TEMPLATE = '/^(#[0-9a-fA-F]{3}|(rgba?|hsla?)\\()/u';
const COLOR_KEY = '/[cC]olor$/u';
const PLAIN_TEMPLATE = 'TemplateLiteral[expressions.length=0]';
const JSX_COLOR = `JSXAttribute[name.name=${COLOR_KEY}]`;
const COLOR_PROPERTY = `:matches(${JSX_COLOR}, Property[key.name=${COLOR_KEY}])`;
const COLOR_NAME = `Literal[value=/^(${CSS_COLOR_NAMES.join('|')})$/u]`;
const MESSAGE =
  'A color comes from the theme: use a token of the theme, or list the file in colorFiles.';

export const themeColorsRules: DummyRuleMap = {
  'theme-colors/no-restricted-syntax': [
    'error',
    { selector: `Literal[value=${COLOR_VALUE}]`, message: MESSAGE },
    {
      selector: `${PLAIN_TEMPLATE} > TemplateElement[value.raw=${COLOR_TEMPLATE}]`,
      message: MESSAGE,
    },
    {
      selector: `${COLOR_PROPERTY} > ${COLOR_NAME}`,
      message: MESSAGE,
    },
  ],
};
