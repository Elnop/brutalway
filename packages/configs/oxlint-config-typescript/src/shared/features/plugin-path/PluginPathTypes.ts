export type OwnPlugin = { name: string; specifier: string };

export type OwnPlugins = {
  exportPlacement: OwnPlugin;
  typeDefinitions: OwnPlugin;
  bannedSyntax: OwnPlugin;
  sonarjs: OwnPlugin;
  functionSize: OwnPlugin;
  lineWidth: OwnPlugin;
};
