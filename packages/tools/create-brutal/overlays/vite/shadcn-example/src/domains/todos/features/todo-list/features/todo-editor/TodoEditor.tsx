import { useId } from 'react';
import type { KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@third-party/shadcn/button';
import { ErrorText } from '@/domains/todos/features/todo-list/shared/features/error/ErrorText.tsx';
import { TextInput } from '@/domains/todos/features/todo-list/shared/features/input/TextInput.tsx';
import { useTitle } from '@/domains/todos/features/todo-list/shared/features/form/useTitle.ts';

type TodoEditorProps = {
  title: string;
  onSave: (title: string) => void;
  onCancel: () => void;
};

function cancelOnEscape(onCancel: () => void) {
  return (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') onCancel();
  };
}

type TodoEditorActionsProps = {
  onCancel: () => void;
};

function TodoEditorActions({ onCancel }: TodoEditorActionsProps) {
  const { t } = useTranslation('todoList');

  return (
    <>
      <Button type="submit" size="sm">
        {t('save')}
      </Button>
      <Button type="button" variant="secondary" size="sm" onClick={onCancel}>
        {t('cancel')}
      </Button>
    </>
  );
}

export function TodoEditor({ title, onSave, onCancel }: TodoEditorProps) {
  const { t } = useTranslation('todoList');
  const id = useId();
  const form = useTitle({ initialTitle: title, clearOnSubmit: false, onSubmit: onSave });

  return (
    <form className="flex min-w-0 flex-[1_1_100%] flex-wrap gap-2" onSubmit={form.submit}>
      <TextInput
        id={id}
        className="h-auto flex-[1_1_10rem] bg-paper py-[0.55rem] text-base text-ink"
        label={t('rename', { title })}
        error={form.error}
        autoFocus
        {...form.field}
        onKeyDown={cancelOnEscape(onCancel)}
      />
      <TodoEditorActions onCancel={onCancel} />
      <ErrorText id={id} error={form.error} />
    </form>
  );
}
