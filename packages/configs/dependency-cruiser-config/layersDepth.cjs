const MAX_FEATURE_DEPTH = 10;
const SUB_FEATURE_OR_SHARED_FEATURE = '(?:features|shared)/[^/]+';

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

module.exports = { MAX_FEATURE_DEPTH, atEveryDepth, belowTheDeepest, featureAtDepth, ruleName };
