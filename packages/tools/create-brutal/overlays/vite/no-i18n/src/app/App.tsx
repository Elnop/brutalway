import { TodoListLayout } from '@/domains/todos/features/todo-list/components/TodoListLayout.tsx';
import { TodoStatsContainer } from '@/domains/todos/features/todo-stats/components/TodoStatsContainer.tsx';

export function App() {
  return (
    <div className="page">
      <header className="page-header">
        <h1>Todos</h1>
        <p>template-vite · brutalway</p>
      </header>
      <main className="page-body">
        <TodoListLayout />
        <TodoStatsContainer />
      </main>
    </div>
  );
}
