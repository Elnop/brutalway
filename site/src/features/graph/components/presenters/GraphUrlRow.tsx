type GraphUrlRowProps = {
  url: string;
  hasError: boolean;
  onUrlChange: (url: string) => void;
};

export function GraphUrlRow({ url, hasError, onUrlChange }: GraphUrlRowProps) {
  return (
    <div className="graph-input-row">
      <input
        id="graph-url"
        type="text"
        aria-invalid={hasError}
        aria-describedby={hasError ? 'graph-url-error' : undefined}
        value={url}
        placeholder="github.com/owner/repo"
        onChange={(event) => onUrlChange(event.target.value)}
      />
      <button type="submit">Analyze</button>
    </div>
  );
}
