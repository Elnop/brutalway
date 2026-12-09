const SCOPE = '(?:features|domains|shared/features|shared/domains)/[^/]+';
const SHARED_FEATURE = 'features/[^/]+';
const SHARED_DOMAIN_MEMBER = 'domains/[^/]+(?:/domains/[^/]+)*/features/[^/]+';

export const SLOT_OF_OWNER = /^(?:features|shared\/features|domains|shared\/domains)\/[^/]+/u;
export const DOMAIN_SLOT_OF_OWNER = /^(?:shared\/)?domains\//u;
export const SHARED_FEATURE_FILE = new RegExp(
  `^(((?:[^/]+/)*?src(?:/${SCOPE})*)/shared/(?:${SHARED_FEATURE}|${SHARED_DOMAIN_MEMBER}))/`,
  'u',
);
