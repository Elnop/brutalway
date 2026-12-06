module.exports = {
  extends: '@brutalway/dependency-cruiser-config/library',
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: { path: '^test/support/fixtures/' },
    tsConfig: { fileName: 'tsconfig.json' },
    parser: 'swc',
    tsPreCompilationDeps: false,
    enhancedResolveOptions: {
      extensions: ['.ts', '.tsx', '.js'],
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default'],
    },
  },
};
