const MESSAGES = require('./messages.json');
const ANALYTICS_SDKS = [
  'posthog-js',
  'posthog-react-native',
  '@segment/analytics-next',
  'mixpanel-browser',
  '@amplitude/analytics-browser',
  'react-ga4',
  '@vercel/analytics',
];
const MAX_FEATURE_DEPTH = 10;
const TEST_CODE = '^test/';
const SOURCE_OR_MIRROR = '^(?:src|test/unit)/';
const SUB_FEATURE_OR_SHARED_FEATURE = '(?:features|shared)/[^/]+';

function presenter() {
  return {
    path: '^src/(features|shared)/.+\\.tsx$',
    pathNot: '(Container|Layout|Page|Content|Config|Provider)\\.tsx$',
  };
}

function featureAtDepth(depth) {
  return SUB_FEATURE_OR_SHARED_FEATURE + `/${SUB_FEATURE_OR_SHARED_FEATURE}`.repeat(depth - 1);
}

function ruleName(base, level) {
  return level === 1 ? base : `${base}-level-${level}`;
}

function atEveryDepth(build) {
  return Array.from({ length: MAX_FEATURE_DEPTH }, (_, index) =>
    build(featureAtDepth(index + 1), index + 1),
  );
}

function belowTheDeepest(build) {
  return atEveryDepth(build).slice(0, -1);
}

function subFeatureRules() {
  return belowTheDeepest((feature, level) => ({
    name: ruleName('no-cross-sub-feature', level),
    severity: 'error',
    comment: MESSAGES.layers['no-cross-sub-feature'],
    from: {
      path: `${SOURCE_OR_MIRROR}(${feature})/features/([^/]+)/`,
    },
    to: {
      path: '^src/$1/',
      pathNot: '^src/$1/(features/$2|shared)/',
    },
  }));
}

function subSharedRules() {
  return belowTheDeepest((feature, level) => ({
    name: ruleName('no-cross-sub-shared', level),
    severity: 'error',
    comment: MESSAGES.layers['no-cross-sub-shared'],
    from: {
      path: `${SOURCE_OR_MIRROR}(${feature})/shared/([^/]+)/`,
    },
    to: {
      path: '^src/$1/',
      pathNot: '^src/$1/shared/$2/',
    },
  }));
}

function tooDeepRules() {
  const tooDeep = `^src/${featureAtDepth(MAX_FEATURE_DEPTH + 1)}/`;
  const comment = MESSAGES.layers['feature-nesting-too-deep'].replace('{max}', MAX_FEATURE_DEPTH);
  return [
    {
      name: 'feature-nesting-too-deep',
      severity: 'error',
      comment,
      from: { path: tooDeep },
      to: {},
    },
    {
      name: 'feature-nesting-too-deep-imported',
      severity: 'error',
      comment,
      from: {},
      to: { path: tooDeep },
    },
  ];
}

module.exports = {
  forbidden: [
    {
      name: 'no-prod-to-tests',
      severity: 'error',
      comment: MESSAGES.layers['no-prod-to-tests'],
      from: {
        pathNot: TEST_CODE,
      },
      to: {
        path: TEST_CODE,
      },
    },
    {
      name: 'unit-test-own-source',
      severity: 'error',
      comment: MESSAGES.layers['unit-test-own-source'],
      from: {
        path: '^test/unit/(.+)\\.test\\.tsx?$',
      },
      to: {
        path: '^src/',
        pathNot: ['^src/$1\\.tsx?$', '^src/$1\\.[^./]+\\.tsx?$', '(Config|Types)\\.ts$'],
        dependencyTypesNot: ['type-only'],
      },
    },
    {
      name: 'not-to-dev-dep',
      severity: 'error',
      comment: MESSAGES.layers['not-to-dev-dep'],
      from: {
        path: '^src/',
      },
      to: {
        dependencyTypes: ['npm-dev'],
      },
    },
    {
      name: 'no-circular',
      severity: 'error',
      comment: MESSAGES.layers['no-circular'],
      from: {},
      to: {
        circular: true,
      },
    },
    {
      name: 'no-unresolvable',
      severity: 'error',
      comment: MESSAGES.layers['no-unresolvable'],
      from: {},
      to: {
        couldNotResolve: true,
      },
    },
    {
      name: 'shared-not-to-features',
      severity: 'error',
      comment: MESSAGES.layers['shared-not-to-features'],
      from: {
        path: `${SOURCE_OR_MIRROR}shared/`,
      },
      to: {
        path: '^src/(app|features)/',
      },
    },
    {
      name: 'no-cross-shared',
      severity: 'error',
      comment: MESSAGES.layers['no-cross-shared'],
      from: {
        path: `${SOURCE_OR_MIRROR}shared/([^/]+)/`,
      },
      to: {
        path: '^src/shared/',
        pathNot: '^src/shared/$1/',
      },
    },
    {
      name: 'features-not-to-app',
      severity: 'error',
      comment: MESSAGES.layers['features-not-to-app'],
      from: {
        path: `${SOURCE_OR_MIRROR}features/`,
      },
      to: {
        path: '^src/app/',
      },
    },
    {
      name: 'app-only-to-features',
      severity: 'error',
      comment: MESSAGES.layers['app-only-to-features'],
      from: {
        path: `${SOURCE_OR_MIRROR}app/`,
      },
      to: {
        path: '^src/shared/',
      },
    },
    {
      name: 'no-cross-feature',
      severity: 'error',
      comment: MESSAGES.layers['no-cross-feature'],
      from: {
        path: `${SOURCE_OR_MIRROR}features/([^/]+)/`,
      },
      to: {
        path: '^src/features/',
        pathNot: '^src/features/$1/',
      },
    },
    ...subFeatureRules(),
    ...subSharedRules(),
    ...tooDeepRules(),
    {
      name: 'presenters-are-pure',
      severity: 'error',
      comment: MESSAGES.layers['presenters-are-pure'],
      from: presenter(),
      to: {
        path: [
          'Store\\.ts$',
          'Client\\.ts$',
          'node_modules/zustand/',
          'node_modules/@tanstack/react-query/',
        ],
        reachable: true,
      },
    },
    {
      name: 'presenters-render-presenters',
      severity: 'error',
      comment: MESSAGES.layers['presenters-render-presenters'],
      from: presenter(),
      to: { path: '(Container|Layout|Page)\\.tsx$' },
    },
    {
      name: 'orchestrators-use-hooks',
      severity: 'error',
      comment: MESSAGES.layers['orchestrators-use-hooks'],
      from: { path: '(Container|Layout|Page)\\.tsx$' },
      to: { path: 'Client\\.ts$' },
    },
    {
      name: 'app-composes-orchestrators',
      severity: 'error',
      comment: MESSAGES.layers['app-composes-orchestrators'],
      from: { path: `${SOURCE_OR_MIRROR}app/` },
      to: {
        path: '^src/features/.+\\.tsx$',
        pathNot: '(Container|Layout|Page|Provider|Content|Config)\\.tsx$',
      },
    },
    {
      name: 'stores-hold-no-server-data',
      severity: 'error',
      comment: MESSAGES.layers['stores-hold-no-server-data'],
      from: { path: 'Store\\.ts$' },
      to: {
        path: '(Client\\.ts$|Keys\\.ts$|node_modules/@tanstack/react-query/|/use[^/]+\\.tsx?$)',
      },
    },
    {
      name: 'analytics-in-tracker',
      severity: 'error',
      comment: MESSAGES.layers['analytics-in-tracker'],
      from: { pathNot: '(^|/)analyticsTracker\\.ts$' },
      to: {
        path: ANALYTICS_SDKS.map((sdk) => `node_modules/${sdk}/`),
      },
    },
    {
      name: 'stores-in-their-folder',
      severity: 'error',
      comment: MESSAGES.layers['stores-in-their-folder'],
      from: {},
      to: {
        path: 'Store\\.ts$',
        pathNot: atEveryDepth((feature) => `^src/${feature}/(stores/)?[^/]+Store\\.ts$`),
      },
    },
  ],
};
