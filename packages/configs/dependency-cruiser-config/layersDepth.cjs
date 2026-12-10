const {
  ANY_DOMAINS,
  FIRST_FEATURE,
  FIRST_SHARED,
  MAX_FEATURE_DEPTH,
  SOME_DOMAINS,
  SOURCE_OR_MIRROR,
  VALUE_KIND,
  featureScopeAtDepth,
  levels,
  scopeAtDepth,
} = require('./lib/scopes.cjs');

function ruleName(base, level) {
  return level === 1 ? base : `${base}-level-${level}`;
}

function atEveryDepth(build) {
  return Array.from({ length: MAX_FEATURE_DEPTH }, (_, index) =>
    build(scopeAtDepth(index + 1), index + 1),
  );
}

function belowTheDeepest(build) {
  return atEveryDepth(build).slice(0, -1);
}

module.exports = {
  ANY_DOMAINS,
  FIRST_FEATURE,
  FIRST_SHARED,
  MAX_FEATURE_DEPTH,
  SOME_DOMAINS,
  SOURCE_OR_MIRROR,
  VALUE_KIND,
  atEveryDepth,
  belowTheDeepest,
  featureScopeAtDepth,
  levels,
  ruleName,
  scopeAtDepth,
};
