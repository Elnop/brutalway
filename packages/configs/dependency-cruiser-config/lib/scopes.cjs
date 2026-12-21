const MAX_FEATURE_DEPTH = 10;
const SOURCE_OR_MIRROR = '^(?:src|test/(?:unit|integration))/';
const VALUE_KIND = '(?:^|/)(?!use[A-Z])[^/]*(?:Config|Types|Keys|Error)\\.ts$';
const DATA_FILE = '\\.(?:json|md)$';
const LEVEL = '(?:shared/)?(?:features|domains)/[^/]+';
const FEATURE_LEVEL = '(?:shared/)?features/[^/]+';
const DOMAIN = 'domains/[^/]+/';

function domainChains(fewest) {
	const chains = Array.from({ length: MAX_FEATURE_DEPTH + 1 - fewest }, (_, index) =>
		DOMAIN.repeat(index + fewest),
	);
	return `(?:${chains.join('|')})`;
}

const ANY_DOMAINS = domainChains(0);
const SOME_DOMAINS = domainChains(1);
const FIRST_FEATURE = `${ANY_DOMAINS}features/[^/]+`;
const FIRST_SHARED = `shared/${ANY_DOMAINS}(?:features/[^/]+|domains/[^/]+(?=/shared/))`;

function levels(count) {
	return `${LEVEL}/`.repeat(count);
}

function scopeAtDepth(depth) {
	return LEVEL + `/${LEVEL}`.repeat(depth - 1);
}

function featureScopeAtDepth(depth) {
	return `${levels(depth - 1)}${FEATURE_LEVEL}`;
}

module.exports = {
	ANY_DOMAINS,
	DATA_FILE,
	FIRST_FEATURE,
	FIRST_SHARED,
	MAX_FEATURE_DEPTH,
	SOME_DOMAINS,
	SOURCE_OR_MIRROR,
	VALUE_KIND,
	featureScopeAtDepth,
	levels,
	scopeAtDepth,
};
