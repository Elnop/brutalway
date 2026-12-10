import MESSAGES from '#messages' with { type: 'json' };

type MessageValues = Record<string, string | number>;

function textOf(key: string): string {
  const found: unknown = key
    .split('.')
    .reduce<unknown>(
      (node, part) => (typeof node === 'object' && node !== null ? Reflect.get(node, part) : node),
      MESSAGES,
    );
  if (typeof found !== 'string') throw new Error(`messages.json has no text for ${key}`);
  return found;
}

export function fillMessage(key: string, values: MessageValues = {}): string {
  return textOf(key).replaceAll(/\{(\w+)\}/gu, (placeholder, name: string) =>
    String(values[name] ?? placeholder),
  );
}
