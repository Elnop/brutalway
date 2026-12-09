import { TodoListLayout } from '@/domains/todos/features/todo-list/components/TodoListLayout.tsx';
import { TodoStatsContainer } from '@/domains/todos/features/todo-stats/components/TodoStatsContainer.tsx';

export default function Home() {
  return (
    <div className="mx-auto max-w-2xl px-4 pt-10 pb-16">
      <header className="mb-8">
        <h1 className="font-display heading-hero">Todos</h1>
        <p className="mt-3 inline-block -rotate-2 chip bg-pink">template-next · brutalway</p>
      </header>
      <main className="grid grid-cols-[minmax(0,1fr)] gap-8">
        <TodoListLayout />
        <TodoStatsContainer />
      </main>
    </div>
  );
}
