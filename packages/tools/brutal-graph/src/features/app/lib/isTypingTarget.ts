const TYPING_TAGS = new Set(['INPUT', 'SELECT', 'TEXTAREA']);

export function isTypingTarget(target: EventTarget | null): boolean {
  const tag: unknown = Reflect.get(Object(target), 'tagName');
  return typeof tag === 'string' && TYPING_TAGS.has(tag.toUpperCase());
}
