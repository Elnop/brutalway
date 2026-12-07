import type { ChangeEvent } from 'react';

type GraphFileInputProps = {
  onJsonFile: (file: File) => void;
};

export function GraphFileInput({ onJsonFile }: GraphFileInputProps) {
  function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file !== undefined) onJsonFile(file);
    event.target.value = '';
  }

  return (
    <>
      <label htmlFor="graph-file">or choose a file</label>
      <input id="graph-file" type="file" accept=".json,application/json" onChange={choose} />
    </>
  );
}
