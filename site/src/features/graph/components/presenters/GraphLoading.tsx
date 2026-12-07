import { loadingLabel } from '@/features/graph/lib/loadingLabel.ts';

type GraphLoadingProps = {
  done: number;
  total: number;
};

export function GraphLoading({ done, total }: GraphLoadingProps) {
  return (
    <p className="graph-status" role="status">
      {loadingLabel(done, total)}
    </p>
  );
}
