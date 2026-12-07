import type { Capabilities, ViewRef } from '#src/features/root/RootTypes.ts';

export function hasCapabilities(
  required: string[] | undefined,
  capabilities: Capabilities,
): boolean {
  const present = Object.entries(capabilities)
    .filter(([, value]) => value !== undefined)
    .map(([name]) => name);
  return (required ?? []).every((name) => present.includes(name));
}

export function availableViews<V extends ViewRef>(views: V[], capabilities: Capabilities): V[] {
  return views.filter((view) => hasCapabilities(view.requires, capabilities));
}
