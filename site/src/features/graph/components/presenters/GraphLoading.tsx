type GraphLoadingProps = {
  done: number;
  total: number;
};

export function GraphLoading({ done, total }: GraphLoadingProps) {
  const isDownloading = total > 0 && done < total;
  return (
    <p className="graph-status" role="status">
      {isDownloading ? `Downloading ${done}/${total} files…` : 'Analysing…'}
    </p>
  );
}
