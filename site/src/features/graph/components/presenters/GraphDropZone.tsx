import { useState } from 'react';
import type { DragEvent } from 'react';
import { isJsonFile } from '@/features/graph/lib/isJsonFile.ts';
import { GraphFileInput } from '@/features/graph/components/presenters/GraphFileInput.tsx';

type GraphDropZoneProps = {
  onJsonFile: (file: File) => void;
};

function leftZone(event: DragEvent): boolean {
  const next = event.relatedTarget;
  return !(next instanceof Node) || !event.currentTarget.contains(next);
}

export function GraphDropZone({ onJsonFile }: GraphDropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  function drop(event: DragEvent) {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files[0];
    if (file !== undefined && isJsonFile(file)) onJsonFile(file);
  }

  function dragOver(event: DragEvent) {
    event.preventDefault();
    setIsDragging(true);
  }

  return (
    <div
      className={isDragging ? 'graph-drop graph-drop-active' : 'graph-drop'}
      onDragOver={dragOver}
      onDragLeave={(event) => leftZone(event) && setIsDragging(false)}
      onDrop={drop}
    >
      <p>Drop a graph .json file here</p>
      <GraphFileInput onJsonFile={onJsonFile} />
    </div>
  );
}
