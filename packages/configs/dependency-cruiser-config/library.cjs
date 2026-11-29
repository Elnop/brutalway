const MESSAGES = require('./messages.json');
const TEST_CODE = '^test/';

module.exports = {
  extends: require.resolve('./layers.cjs'),
  forbidden: [
    {
      name: 'not-to-dev-dep',
      severity: 'error',
      comment: MESSAGES.library['not-to-dev-dep'],
      from: {
        path: '^src/',
      },
      to: {
        dependencyTypes: ['npm-dev'],
        dependencyTypesNot: ['npm-peer'],
      },
    },
    {
      name: 'entries-not-imported',
      severity: 'error',
      comment: MESSAGES.library['entries-not-imported'],
      from: { pathNot: TEST_CODE },
      to: { path: '^src/[^/]+\\.ts$' },
    },
    {
      name: 'no-app-folder',
      severity: 'error',
      comment: MESSAGES.library['no-app-folder'],
      from: { path: '^src/app/' },
      to: {},
    },
  ],
};
