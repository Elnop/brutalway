export const KIND_FOLDER_CONTENT: Record<
  'styles' | 'types' | 'configs',
  { allow: RegExp[]; exclude: RegExp[] }
> = {
  styles: { allow: [/\.css$/u], exclude: [/\.module\.css$/u] },
  types: { allow: [/Types\.ts$/u], exclude: [] },
  configs: { allow: [/Config\.ts$/u, /Config\.test\.ts$/u], exclude: [] },
};
