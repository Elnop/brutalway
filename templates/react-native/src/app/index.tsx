import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { PageLayout } from '@/features/page-layout/PageLayout.tsx';
import { TodoListLayout } from '@/domains/todos/features/todo-list/components/TodoListLayout.tsx';
import { TodoStatsContainer } from '@/domains/todos/features/todo-stats/components/TodoStatsContainer.tsx';

export default function HomePage() {
  const { t } = useTranslation('app');
  return (
    <PageLayout title={t('title')} tagline={t('tagline')}>
      <Stack.Screen options={{ title: t('title') }} />
      <TodoListLayout />
      <TodoStatsContainer />
    </PageLayout>
  );
}
