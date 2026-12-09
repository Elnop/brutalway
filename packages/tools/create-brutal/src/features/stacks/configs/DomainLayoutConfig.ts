export const DOMAIN_LAYOUT_PATHS: [RegExp, string][] = [
  [/todo-list\/shared\/(title-(?:form|error|input))\b/gu, 'todo-list/shared/features/$1'],
  [/(?<!domains\/todos\/)features\/todo-list/gu, 'domains/todos/features/todo-list'],
  [/(?<!domains\/todos\/)features\/todo-stats/gu, 'domains/todos/features/todo-stats'],
  [/shared\/todos/gu, 'domains/todos/shared/features/todos'],
  [/shared\/analytics/gu, 'shared/features/analytics'],
  [/src\/features\/\*\/locales/gu, 'src/domains/*/features/*/locales'],
];
