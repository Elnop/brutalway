type GraphWarningProps = {
  message: string | null;
};

export function GraphWarning({ message }: GraphWarningProps) {
  if (message === null) return null;
  return (
    <p className="graph-warning" role="status">
      {message}
    </p>
  );
}
