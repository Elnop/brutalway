const MESSAGES = require('./messages.json');
const {
  domainSharedPrivateRules,
  featureSharedPrivateRules,
  subFeatureOnlyFromParentRules,
} = require('./lib/domainRules.cjs');
const {
  ANY_DOMAINS,
  FIRST_FEATURE,
  FIRST_SHARED,
  MAX_FEATURE_DEPTH,
  SOME_DOMAINS,
  SOURCE_OR_MIRROR,
  VALUE_KIND,
  belowTheDeepest,
  featureScopeAtDepth,
  ruleName,
  scopeAtDepth,
} = require('./layersDepth.cjs');
const ANALYTICS_SDKS = [
  'posthog-js',
  'posthog-react-native',
  '@segment/analytics-next',
  'mixpanel-browser',
  '@amplitude/analytics-browser',
  'react-ga4',
  '@vercel/analytics',
];
const TEST_CODE = '^test/';
const SCHEMAS = 'Schemas\\.ts$';
const SETUP_FILES = '^(?:jest|vitest)\\.setup\\.tsx?$';

function presenter() {
  return {
    path: '^src/(features|shared|domains)/.+\\.tsx$',
    pathNot: '(Container|Layout|Page|Content|Config|Provider)\\.tsx$',
  };
}

function subFeatureRules() {
  return belowTheDeepest((scope, level) => ({
    name: ruleName('no-cross-sub-feature', level),
    severity: 'error',
    comment: MESSAGES.layers['no-cross-sub-feature'],
    from: {
      path: `${SOURCE_OR_MIRROR}(${scope})/features/([^/]+)/`,
    },
    to: {
      path: '^src/$1/',
      pathNot: '^src/$1/(features/$2|shared)/',
    },
  }));
}

function subSharedRules() {
  return belowTheDeepest((scope, level) => ({
    name: ruleName('no-cross-sub-shared', level),
    severity: 'error',
    comment: MESSAGES.layers['no-cross-sub-shared'],
    from: {
      path: `${SOURCE_OR_MIRROR}(${scope})/shared/((?:features|domains)/[^/]+)/`,
    },
    to: {
      path: '^src/$1/',
      pathNot: '^src/$1/shared/$2/',
    },
  }));
}

function tooDeepRules() {
  const tooDeep = `^src/${scopeAtDepth(MAX_FEATURE_DEPTH + 1)}/`;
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
  options: { tsPreCompilationDeps: true },
  forbidden: [
    {
      name: 'no-prod-to-tests',
      severity: 'error',
      comment: MESSAGES.layers['no-prod-to-tests'],
      from: {
        pathNot: [TEST_CODE, SETUP_FILES],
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
        path: '^test/unit/(.+?)(?:\\.(?:web|ios|android|native))?\\.test\\.tsx?$',
      },
      to: {
        path: '^src/',
        pathNot: ['^src/$1\\.(tsx?|json)$', '^src/$1\\.[^./]+\\.tsx?$', VALUE_KIND],
        dependencyTypesNot: ['type-only'],
      },
    },
    {
      name: 'value-kinds-are-leaves',
      severity: 'error',
      comment: MESSAGES.layers['value-kinds-are-leaves'],
      from: {
        path: `^src/.*${VALUE_KIND}`,
      },
      to: {
        path: '^src/',
        pathNot: [VALUE_KIND, '\\.json$', SCHEMAS],
      },
    },
    {
      name: 'value-kinds-only-type-schemas',
      severity: 'error',
      comment: MESSAGES.layers['value-kinds-only-type-schemas'],
      from: {
        path: `^src/.*${VALUE_KIND}`,
      },
      to: {
        path: `^src/.*${SCHEMAS}`,
        dependencyTypesNot: ['type-only'],
      },
    },
    {
      name: 'test-support-no-src-runtime',
      severity: 'error',
      comment: MESSAGES.layers['test-support-no-src-runtime'],
      from: {
        path: ['^test/support/', SETUP_FILES],
      },
      to: {
        path: '^src/',
        pathNot: [VALUE_KIND, '\\.json$'],
        dependencyTypesNot: ['type-only'],
      },
    },
    {
      name: 'test-imports-src-and-test-only',
      severity: 'error',
      comment: MESSAGES.layers['test-imports-src-and-test-only'],
      from: {
        path: ['^test/', SETUP_FILES],
      },
      to: {
        dependencyTypes: ['local'],
        pathNot: '^(?:src|test)/',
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
        path: '^src/(app|features|domains)/',
      },
    },
    {
      name: 'no-cross-shared',
      severity: 'error',
      comment: MESSAGES.layers['no-cross-shared'],
      from: {
        path: `${SOURCE_OR_MIRROR}(${FIRST_SHARED})/`,
      },
      to: {
        path: `^src/shared/${ANY_DOMAINS}features/`,
        pathNot: '^src/$1/',
      },
    },
    {
      name: 'features-not-to-app',
      severity: 'error',
      comment: MESSAGES.layers['features-not-to-app'],
      from: {
        path: `${SOURCE_OR_MIRROR}(?:features|domains)/`,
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
        path: `${SOURCE_OR_MIRROR}(${FIRST_FEATURE})/`,
      },
      to: {
        path: `^src/${ANY_DOMAINS}features/`,
        pathNot: '^src/$1/',
      },
    },
    {
      name: 'domain-shared-not-to-features',
      severity: 'error',
      comment: MESSAGES.layers['domain-shared-not-to-features'],
      from: {
        path: `${SOURCE_OR_MIRROR}${SOME_DOMAINS}shared/`,
      },
      to: {
        path: '^src/(?:features|domains)/',
        pathNot: `^src/${SOME_DOMAINS}shared/`,
      },
    },
    ...subFeatureOnlyFromParentRules(),
    ...domainSharedPrivateRules(),
    ...featureSharedPrivateRules(),
    ...subFeatureRules(),
    ...subSharedRules(),
    ...tooDeepRules(),
    {
      name: 'presenters-are-pure',
      severity: 'error',
      comment: MESSAGES.layers['presenters-are-pure'],
      from: presenter(),
      to: {
        path: ['^src/.+Store\\.ts$', '^src/.+Client\\.ts$'],
        reachable: true,
      },
    },
    {
      name: 'presenters-no-state-libraries',
      severity: 'error',
      comment: MESSAGES.layers['presenters-no-state-libraries'],
      from: presenter(),
      to: {
        path: ['node_modules/zustand/', 'node_modules/@tanstack/react-query/'],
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
        path: '^src/(?:features|domains)/.+\\.tsx$',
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
        pathNot: Array.from({ length: MAX_FEATURE_DEPTH }, (_, index) => index + 1).flatMap(
          (depth) => [
            `^src/${featureScopeAtDepth(depth)}/(stores/)?[^/]+Store\\.ts$`,
            `^test/support/mocks/${featureScopeAtDepth(depth)}/(stores/)?[^/]+Store\\.ts$`,
          ],
        ),
      },
    },
  ],
};
