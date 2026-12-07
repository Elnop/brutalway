import { useState } from 'react';
import type { SyntheticEvent } from 'react';
import type { GithubRepoRef } from 'brutal-graph/analyze';
import { GraphDropZone } from '@/features/graph/components/presenters/GraphDropZone.tsx';
import { GraphUrlRow } from '@/features/graph/components/presenters/GraphUrlRow.tsx';
import { graphInput } from '@/features/graph/lib/graphInput.ts';

type GraphInputFormProps = {
  initialUrl: string;
  onRepository: (ref: GithubRepoRef, url: string) => void;
  onJsonFile: (file: File) => void;
};

export function GraphInputForm({ initialUrl, onRepository, onJsonFile }: GraphInputFormProps) {
  const [url, setUrl] = useState(initialUrl);
  const [message, setMessage] = useState('');

  function submit(event: SyntheticEvent) {
    event.preventDefault();
    const input = graphInput(url);
    setMessage(input.kind === 'error' ? input.message : '');
    if (input.kind === 'github') onRepository(input.ref, url.trim());
  }

  return (
    <div className="graph-input">
      <form className="graph-input-form" onSubmit={submit}>
        <label htmlFor="graph-url">GitHub repository URL</label>
        <GraphUrlRow url={url} hasError={message !== ''} onUrlChange={setUrl} />
        {message !== '' && (
          <p id="graph-url-error" role="alert">
            {message}
          </p>
        )}
      </form>
      <GraphDropZone onJsonFile={onJsonFile} />
    </div>
  );
}
