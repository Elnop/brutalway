const MESSAGES = require('./messages.json');
const TEST_CODE = '^test/';

module.exports = {
  extends: require.resolve('./layers.cjs'),
  forbidden: [
    {
      name: 'routes-not-to-queries',
      severity: 'error',
      comment: MESSAGES.server['routes-not-to-queries'],
      from: { path: 'Routes\\.ts$' },
      to: { path: 'Queries\\.ts$' },
    },
    {
      name: 'queries-behind-services',
      severity: 'error',
      comment: MESSAGES.server['queries-behind-services'],
      from: {
        pathNot: ['Service\\.ts$', 'Worker\\.ts$', 'Queries\\.ts$', TEST_CODE],
      },
      to: { path: 'Queries\\.ts$' },
    },
    {
      name: 'database-in-queries',
      severity: 'error',
      comment: MESSAGES.server['database-in-queries'],
      from: { pathNot: ['Queries\\.ts$', '^src/features/database/', TEST_CODE] },
      to: { path: ['^(node:)?sqlite$', 'node_modules/(pg|postgres|mysql2|better-sqlite3)/'] },
    },
    {
      name: 'workers-started-from-app',
      severity: 'error',
      comment: MESSAGES.server['workers-started-from-app'],
      from: { pathNot: ['^src/app/', TEST_CODE] },
      to: { path: 'Worker\\.ts$' },
    },
    {
      name: 'http-in-clients',
      severity: 'error',
      comment: MESSAGES.server['http-in-clients'],
      from: { pathNot: ['Client\\.ts$', TEST_CODE] },
      to: { path: ['^(node:)?https?$', 'node_modules/(undici|axios|got|node-fetch)/'] },
    },
  ],
};
