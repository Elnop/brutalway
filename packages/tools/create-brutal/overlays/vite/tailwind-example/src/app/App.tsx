import { useTranslation } from 'react-i18next';
import { TodoListLayout } from '@/domains/todos/features/todo-list/components/TodoListLayout.tsx';
import { TodoStatsContainer } from '@/domains/todos/features/todo-stats/components/TodoStatsContainer.tsx';

export function App() {
  const { t } = useTranslation('app');
  return (
    <div className="mx-auto max-w-2xl px-4 pt-10 pb-16">
      <header className="mb-8">
        <h1 className="font-display heading-hero">{t('title')}</h1>
        <p className="mt-3 inline-block -rotate-2 chip bg-pink">{t('tagline')}</p>
      </header>
      <main className="grid grid-cols-[minmax(0,1fr)] gap-8">
        <TodoListLayout />
        <TodoStatsContainer />
      </main>
    </div>
  );
}
