type GraphUrlRowProps = {
  url: string;
  onUrlChange: (url: string) => void;
};

export function GraphUrlRow({ url, onUrlChange }: GraphUrlRowProps) {
  return (
    <div className="graph-input-row">
      <input
        id="graph-url"
        type="text"
        value={url}
        placeholder="github.com/owner/repo"
        onChange={(event) => onUrlChange(event.target.value)}
      />
      <button type="submit">Analyze</button>
    </div>
  );
}
