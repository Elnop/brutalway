export const ERROR_MESSAGE = [
  ' no-cross-feature',
  '  src/domains/todos/features/todo-stats/TodoStats.tsx',
  '  → src/domains/todos/features/todo-list/components/presenters/TodoItem.tsx',
  '',
  '  A feature never imports another feature, and a member of a domain',
  '  (features/<m>/ in a domain) is a feature: it imports no other member,',
  '  no feature and no member of another domain. Move what they share down',
  '  to a shared feature in src/shared/features/, or into the shared/features/',
  '  of their domain, named after its concept.',
].join('\n');
