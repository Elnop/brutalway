import { useState } from 'react';

export function useLastRepository(repository: string): string {
  const [last, setLast] = useState('');
  if (repository !== '' && repository !== last) setLast(repository);
  return last;
}
