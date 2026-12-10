import { useId } from 'react';
import type { KeyboardEvent } from 'react';
import { Button } from '@third-party/shadcn/button';
import { TitleError } from '@/domains/todos/features/todo-list/shared/features/title-error/TitleError.tsx';
import { TitleInput } from '@/domains/todos/features/todo-list/shared/features/title-input/TitleInput.tsx';
import { useTitleForm } from '@/domains/todos/features/todo-list/shared/features/title-form/useTitleForm.ts';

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
  return (
    <>
      <Button type="submit" size="sm">
        Save
      </Button>
      <Button type="button" variant="secondary" size="sm" onClick={onCancel}>
        Cancel
      </Button>
    </>
  );
}

export function TodoEditor({ title, onSave, onCancel }: TodoEditorProps) {
  const id = useId();
  const form = useTitleForm({ initialTitle: title, clearOnSubmit: false, onSubmit: onSave });

  return (
    <form className="flex min-w-0 flex-[1_1_100%] flex-wrap gap-2" onSubmit={form.submit}>
      <TitleInput
        id={id}
        className="h-auto flex-[1_1_10rem] bg-paper py-[0.55rem] text-base text-ink"
        label={`Rename ${title}`}
        error={form.error}
        autoFocus
        {...form.field}
        onKeyDown={cancelOnEscape(onCancel)}
      />
      <TodoEditorActions onCancel={onCancel} />
      <TitleError id={id} error={form.error} />
    </form>
  );
}
