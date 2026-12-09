import { useTranslation } from 'react-i18next';
import { ErrorText } from '@/domains/todos/features/todo-list/shared/features/error/ErrorText.tsx';
import { TextInput } from '@/domains/todos/features/todo-list/shared/features/input/TextInput.tsx';
import { useTitle } from '@/domains/todos/features/todo-list/shared/features/form/useTitle.ts';
import styles from '@/domains/todos/features/todo-list/components/presenters/TodoInput.module.css';

type TodoInputProps = {
  onAdd: (title: string) => void;
};

export function TodoInput({ onAdd }: TodoInputProps) {
  const { t } = useTranslation('todoList');
  const { field, error, submit } = useTitle({
    initialTitle: '',
    clearOnSubmit: true,
    onSubmit: onAdd,
  });

  return (
    <form className={styles.form} onSubmit={submit}>
      <TextInput
        id="new-todo"
        label={t('newTask')}
        error={error}
        placeholder={t('placeholder')}
        autoComplete="off"
        {...field}
      />
      <button type="submit" className="button button-yellow">
        {t('add')}
      </button>
      <ErrorText id="new-todo" error={error} />
    </form>
  );
}
