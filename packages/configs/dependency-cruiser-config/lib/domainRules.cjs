const MESSAGES = require('../messages.json');
const {
  SOURCE_OR_MIRROR,
  atEveryDepth,
  belowTheDeepest,
  featureScopeAtDepth,
  levels,
  ruleName,
} = require('../layersDepth.cjs');

function fromInsideOrShallowerThan(scope, depth) {
  return `${SOURCE_OR_MIRROR}(?:(${scope})/|(?!${levels(depth)}))`;
}

function subFeatureOnlyFromParentRules() {
  return belowTheDeepest((scope, level) => ({
    name: ruleName('sub-feature-only-from-parent', level),
    severity: 'error',
    comment: MESSAGES.layers['sub-feature-only-from-parent'],
    from: { path: fromInsideOrShallowerThan(scope, level) },
    to: {
      path: `^src/${featureScopeAtDepth(level)}/features/[^/]+/`,
      pathNot: '^src/$1/',
    },
  }));
}

function domainSharedPrivateRules() {
  return atEveryDepth((scope, level) => ({
    name: ruleName('domain-shared-private', level),
    severity: 'error',
    comment: MESSAGES.layers['domain-shared-private'],
    from: { path: fromInsideOrShallowerThan(scope, level) },
    to: {
      path: `^src/${levels(level - 1)}(?:shared/)?domains/[^/]+/shared/`,
      pathNot: '^src/$1/',
    },
  }));
}

function featureSharedPrivateRules() {
  return atEveryDepth((scope, level) => ({
    name: ruleName('feature-shared-private', level),
    severity: 'error',
    comment: MESSAGES.layers['feature-shared-private'],
    from: { path: fromInsideOrShallowerThan(scope, level) },
    to: {
      path: `^src/${featureScopeAtDepth(level)}/shared/`,
      pathNot: '^src/$1/',
    },
  }));
}

module.exports = {
  domainSharedPrivateRules,
  featureSharedPrivateRules,
  subFeatureOnlyFromParentRules,
};
