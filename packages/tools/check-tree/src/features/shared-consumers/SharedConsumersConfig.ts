export const SCOPE = '(?:features|domains|shared/features|shared/domains)/[^/]+';
export const SHARED_FEATURE = 'features/[^/]+';
export const SHARED_DOMAIN_MEMBER = 'domains/[^/]+(?:/domains/[^/]+)*/features/[^/]+';
export const SLOT_OF_OWNER = /^(?:features|shared\/features|domains|shared\/domains)\/[^/]+/u;
export const DOMAIN_SLOT_OF_OWNER = /^(?:shared\/)?domains\//u;
export const REGEX_SPECIALS = /[$()*+.?[\]^{|}\\]/gu;
