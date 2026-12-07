export function recordOfQuery(params: URLSearchParams): Record<string, string[]> {
  const record: Record<string, string[]> = {};
  for (const [key, value] of params) {
    record[key] = [...(record[key] ?? []), value];
  }
  return record;
}
