export type OwnPlugin = { name: string; specifier: string };

export type OwnPlugins = {
  exportPlacement: OwnPlugin;
  typeDefinitions: OwnPlugin;
  sonarjs: OwnPlugin;
  functionSize: OwnPlugin;
  lineWidth: OwnPlugin;
};
