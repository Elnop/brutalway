export const DOMAIN_LAYOUT_PATHS: [RegExp, string][] = [
  [/todo-list\/shared\/title-form\b/gu, 'todo-list/shared/features/form'],
  [/todo-list\/shared\/title-error\b/gu, 'todo-list/shared/features/error'],
  [/todo-list\/shared\/title-input\b/gu, 'todo-list/shared/features/input'],
  [/shared\/features\/form\/TodosSchemas/gu, 'shared/features/form/Schemas'],
  [/(?<!domains\/todos\/)features\/todo-list/gu, 'domains/todos/features/todo-list'],
  [/(?<!domains\/todos\/)features\/todo-stats/gu, 'domains/todos/features/todo-stats'],
  [/shared\/todos/gu, 'domains/todos/shared/features/todos'],
  [/shared\/analytics/gu, 'shared/features/analytics'],
  [/src\/features\/\*\/locales/gu, 'src/domains/*/features/*/locales'],
];

export const DOMAIN_LAYOUT_NAMES: [RegExp, string][] = [
  [/\bTitleError\b/gu, 'ErrorText'],
  [/\bTitleInput\b/gu, 'TextInput'],
  [/\buseTitleForm\b/gu, 'useTitle'],
  [/\bTitleFormOptions\b/gu, 'TitleOptions'],
  [/\bTodoItemActions\b/gu, 'Actions'],
  [/\bTodoItemCheck\b/gu, 'ItemCheck'],
  [/\bTodoFilters\b/gu, 'FilterBar'],
  [/\bTodoStatsContainer\b/gu, 'StatsContainer'],
  [/\bnormalizeTitle\b/gu, 'cleanTitle'],
  [/\bTodoDraftSchema\b/gu, 'DraftSchema'],
];
