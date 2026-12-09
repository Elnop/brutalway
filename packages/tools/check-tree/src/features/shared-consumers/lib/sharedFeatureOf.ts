import {
  REGEX_SPECIALS,
  SCOPE,
  SHARED_DOMAIN_MEMBER,
  SHARED_FEATURE,
} from '#src/features/shared-consumers/SharedConsumersConfig.ts';
import type { SharedFeature } from '#src/features/shared-consumers/SharedConsumersTypes.ts';

function sharedFeatureFile(root: string): RegExp {
  const anchor = root.replaceAll(REGEX_SPECIALS, String.raw`\$&`);
  return new RegExp(
    `^((${anchor}(?:/${SCOPE})*)/shared/(?:${SHARED_FEATURE}|${SHARED_DOMAIN_MEMBER}))/`,
    'u',
  );
}

export function sharedFeatureOf(root: string, path: string): SharedFeature | undefined {
  const [, folder, owner] = sharedFeatureFile(root).exec(path) ?? [];
  if (folder === undefined || owner === undefined) return undefined;
  return { owner, folder };
}
