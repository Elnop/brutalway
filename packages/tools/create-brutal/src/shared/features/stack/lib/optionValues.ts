import type {
  AnswerValue,
  Answers,
  ChoiceOption,
  StackOption,
} from '#src/shared/features/stack/StackTypes.ts';

export function isChoice(option: StackOption): option is ChoiceOption {
  return 'values' in option;
}

export function candidateValues(option: StackOption): AnswerValue[] {
  return isChoice(option) ? option.values.map((value) => value.id) : [true, false];
}

export function withDefaultFrom(option: StackOption, known: Answers): StackOption {
  if (!isChoice(option) || option.defaultBy === undefined) return option;
  const chosen = known[option.defaultBy.id];
  const fromAnswer = typeof chosen === 'string' ? option.defaultBy.values[chosen] : undefined;
  return { ...option, default: fromAnswer ?? option.default };
}
