import { CommandLine } from '@/shared/command-line/CommandLine.tsx';

type GraphErrorProps = {
  message: string;
  cliHint: boolean;
};

export function GraphError({ message, cliHint }: GraphErrorProps) {
  return (
    <div className="graph-status">
      <p role="alert">{message}</p>
      {cliHint && <CommandLine shadow="paper" command="npx brutal-graph" />}
    </div>
  );
}
