import type { ReactNode } from 'react';
import { CommandLine } from '@/shared/features/command-line/CommandLine.tsx';

type GraphErrorProps = {
  message: string;
  cliHint: boolean;
  children?: ReactNode;
};

export function GraphError({ message, cliHint, children }: GraphErrorProps) {
  return (
    <div className="graph-status">
      <p role="alert">{message}</p>
      {cliHint && <CommandLine shadow="paper" command="npx brutal-graph" />}
      {children}
    </div>
  );
}
