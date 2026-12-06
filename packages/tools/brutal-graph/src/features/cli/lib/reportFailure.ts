export function reportFailure(message: string): number {
  process.stderr.write(`brutal-graph: ${message}\n`);
  return 1;
}
