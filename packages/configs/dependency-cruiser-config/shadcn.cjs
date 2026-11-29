const MESSAGES = require('./messages.json');

module.exports = {
  extends: require.resolve('./layers.cjs'),
  forbidden: [
    {
      name: 'third-party-not-to-src',
      severity: 'error',
      comment: MESSAGES.shadcn['third-party-not-to-src'],
      from: { path: '^third-party/' },
      to: { path: '^src/' },
    },
    {
      name: 'third-party-packages-only-from-third-party',
      severity: 'error',
      comment: MESSAGES.shadcn['third-party-packages-only-from-third-party'],
      from: { pathNot: '^third-party/' },
      to: { path: 'node_modules/(radix-ui|@radix-ui/[^/]+|class-variance-authority)/' },
    },
  ],
};
