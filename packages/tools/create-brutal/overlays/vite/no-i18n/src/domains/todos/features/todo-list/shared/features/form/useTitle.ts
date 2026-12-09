import { useState } from 'react';
import type { ChangeEvent, SubmitEvent } from 'react';
import { cleanTitle } from '@/domains/todos/shared/features/todos/lib/cleanTitle.ts';

type TitleOptions = {
  initialTitle: string;
  clearOnSubmit: boolean;
  onSubmit: (title: string) => void;
};

export function useTitle({ initialTitle, clearOnSubmit, onSubmit }: TitleOptions) {
  const [title, setTitle] = useState(initialTitle);
  const [blank, setBlank] = useState(false);

  function change(event: ChangeEvent<HTMLInputElement>) {
    setTitle(event.target.value);
    setBlank(false);
  }

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = cleanTitle(title);
    if (normalized === '') {
      setBlank(true);
      return;
    }
    onSubmit(normalized);
    if (clearOnSubmit) setTitle('');
  }

  return {
    field: { value: title, onChange: change },
    error: blank ? 'The title is blank' : undefined,
    submit,
  };
}
