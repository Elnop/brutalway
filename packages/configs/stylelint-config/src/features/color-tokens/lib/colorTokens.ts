import { isAbsolute, join, resolve } from 'node:path';
import stylelint from 'stylelint';
import type { Rule } from 'stylelint';
import texts from '#src/messages.json' with { type: 'json' };
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';
import { colorLiterals } from '#src/features/color-tokens/lib/colorLiterals.ts';
import { oklab, oklabDistance } from '@brutalway/lint-utils/oklab';
import { readColorTokens } from '#src/features/color-tokens/lib/readColorTokens.ts';
import type { ColorToken, Oklab } from '@brutalway/lint-utils/ColorTypes';
import type { ColorTokensOptions } from '#src/features/color-tokens/ColorTokensTypes.ts';

const { utils } = stylelint;
const ruleName = 'brutalway/color-tokens';
const DEFAULT_STYLESHEET = 'src/app/globals.css';
const SUGGESTIONS = 3;

const messages = utils.ruleMessages(ruleName, {
  notToken: (literal: string, stylesheet: string, closest: string) =>
    fillMessage(texts.notToken, { literal, stylesheet, closest }),
  noTokens: (literal: string, stylesheet: string) =>
    fillMessage(texts.noTokens, { literal, stylesheet }),
});

function closestTokens(tokens: ColorToken[], color: Oklab | undefined): ColorToken[] {
  if (color === undefined) return tokens.slice(0, SUGGESTIONS);
  return tokens
    .toSorted(
      (left, right) =>
        oklabDistance(left.color ?? color, color) - oklabDistance(right.color ?? color, color),
    )
    .slice(0, SUGGESTIONS);
}

function isOptions(value: unknown): value is ColorTokensOptions {
  return (
    typeof value === 'object' &&
    value !== null &&
    (!('stylesheet' in value) || typeof value.stylesheet === 'string')
  );
}

function stylesheetOption(secondary: unknown): string {
  return isOptions(secondary) ? (secondary.stylesheet ?? DEFAULT_STYLESHEET) : DEFAULT_STYLESHEET;
}

function literalMessage(tokens: ColorToken[], literal: string, stylesheet: string): string {
  if (tokens.length === 0) return messages.noTokens(literal, stylesheet);
  const closest = closestTokens(tokens, oklab(literal))
    .map((token) => `var(${token.name})`)
    .join(', ');
  return messages.notToken(literal, stylesheet, closest);
}

export function colorTokens(primary: unknown, secondary: unknown): ReturnType<Rule> {
  return (root, result) => {
    const valid = utils.validateOptions(
      result,
      ruleName,
      { actual: primary, possible: [true] },
      { actual: secondary, possible: isOptions, optional: true },
    );
    if (!valid) return;
    const stylesheet = stylesheetOption(secondary);
    const stylesheetPath = isAbsolute(stylesheet) ? stylesheet : join(process.cwd(), stylesheet);
    const file = root.source?.input.file;
    if (file !== undefined && resolve(file) === resolve(stylesheetPath)) return;
    const tokens = readColorTokens(stylesheetPath);
    root.walkDecls((declaration) => {
      for (const literal of colorLiterals(declaration.prop, declaration.value)) {
        const message = literalMessage(tokens, literal, stylesheet);
        utils.report({ result, ruleName, message, node: declaration, word: literal });
      }
    });
  };
}

colorTokens.ruleName = ruleName;
colorTokens.messages = messages;
