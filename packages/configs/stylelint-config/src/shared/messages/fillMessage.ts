export function fillMessage(template: string, values: Record<string, string>): string {
  return template.replaceAll(
    /\{(\w+)\}/gu,
    (placeholder, name: string) => values[name] ?? placeholder,
  );
}
