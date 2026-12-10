export const ERROR_MESSAGE = [
  ' no-cross-feature',
  '  src/domains/todos/features/todo-stats/TodoStats.tsx',
  '  → src/domains/todos/features/todo-list/components/presenters/TodoItem.tsx',
  '',
  '  A feature never imports another feature: move what they share',
  '  down to a shared feature in src/shared/features/, named after its concept.',
].join('\n');
