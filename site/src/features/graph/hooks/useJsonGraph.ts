import { useRef, useState } from 'react';
import type { AnalysisState, JsonInput } from '@/features/graph/GraphTypes.ts';
import { readGraphFile } from '@/features/graph/lib/readGraphFile.ts';

const FILE_UNREADABLE: AnalysisState = {
  status: 'error',
  message: 'This file could not be read.',
  cliHint: false,
};

async function stateOfFile(file: File): Promise<AnalysisState> {
  try {
    return readGraphFile(await file.text());
  } catch {
    return FILE_UNREADABLE;
  }
}

export function useJsonGraph() {
  const [json, setJson] = useState<JsonInput | null>(null);
  const lastId = useRef(0);

  function loadFile(file: File) {
    lastId.current += 1;
    const id = lastId.current;
    setJson({ id, name: file.name, state: { status: 'reading' } });
    void stateOfFile(file).then((state) => {
      if (id === lastId.current) setJson({ id, name: file.name, state });
    });
  }

  function clear() {
    lastId.current += 1;
    setJson(null);
  }

  return { json, loadFile, clear };
}
