import { fileCount, loadingLabel } from '@/features/graph/lib/loadingLabel.ts';

type GraphLoadingProps = {
  done: number;
  total: number;
};

export function GraphLoading({ done, total }: GraphLoadingProps) {
  return (
    <p className="graph-status">
      <span role="status">{loadingLabel(done, total)}</span>{' '}
      <span aria-hidden="true">{fileCount(done, total)}</span>
    </p>
  );
}
