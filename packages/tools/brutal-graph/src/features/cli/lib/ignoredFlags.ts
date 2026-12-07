type FlagValues = {
  port?: string | undefined;
  'no-open'?: boolean | undefined;
  'embed-sources'?: boolean | undefined;
};

export function ignoredFlags(values: FlagValues): string[] {
  const given = [
    values.port === undefined ? null : '--port',
    values['no-open'] === true ? '--no-open' : null,
    values['embed-sources'] === true ? '--embed-sources' : null,
  ];
  return given.filter((flag) => flag !== null);
}
