import messages from '#messages.json' with { type: 'json' };

type MessageValues = Record<string, string | number>;

function messageTemplate(key: string): string {
  let node: unknown = messages;
  for (const part of key.split('.')) {
    node =
      typeof node === 'object' && node !== null
        ? Object.entries(node).find(([name]) => name === part)?.[1]
        : undefined;
  }
  if (typeof node !== 'string') throw new Error(`no message "${key}" in messages.json`);
  return node;
}

export function fillMessage(key: string, values: MessageValues = {}): string {
  return messageTemplate(key).replaceAll(/\{(\w+)\}/gu, (placeholder, name: string) =>
    name in values ? String(values[name]) : placeholder,
  );
}
