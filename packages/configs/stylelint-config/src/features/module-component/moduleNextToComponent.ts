import stylelint from 'stylelint';
import type { Rule } from 'stylelint';
import texts from '#src/messages.json' with { type: 'json' };
import { fillMessage } from '#src/shared/features/messages/fillMessage.ts';
import {
  cssModuleComponent,
  moduleName,
} from '#src/shared/features/css-modules/cssModuleComponent.ts';

const { utils } = stylelint;
const ruleName = 'brutalway/module-next-to-component';

const messages = utils.ruleMessages(ruleName, {
  alone: (name: string) => fillMessage(texts.alone, { name }),
});

export function moduleNextToComponent(primary: unknown): ReturnType<Rule> {
  return (root, result) => {
    if (!utils.validateOptions(result, ruleName, { actual: primary, possible: [true] })) return;
    const file = root.source?.input.file;
    const name = moduleName(file);
    if (file === undefined || name === undefined || cssModuleComponent(file, name) !== undefined) {
      return;
    }
    utils.report({
      result,
      ruleName,
      message: messages.alone(name),
      node: root,
      index: 0,
      endIndex: 0,
    });
  };
}

moduleNextToComponent.ruleName = ruleName;
moduleNextToComponent.messages = messages;
