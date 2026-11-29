export const ERROR_MESSAGE = [
  ' no-cross-feature',
  '  src/features/todo-stats/TodoStats.tsx',
  '  → src/features/todo-list/components/presenters/TodoItem.tsx',
  '',
  '  A feature never imports another feature: move what they share',
  '  down to a shared feature in src/shared/, named after its concept.',
].join('\n');
