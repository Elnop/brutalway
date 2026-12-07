const SCRIPT_BODY = `
const table = TABLE;
const hash = location.hash;
if (hash.startsWith('#/')) {
  const body = hash.slice(1);
  const sectionStart = body.indexOf('#');
  const section = sectionStart === -1 ? '' : body.slice(sectionStart + 1);
  const pathAndQuery = sectionStart === -1 ? body : body.slice(0, sectionStart);
  const queryStart = pathAndQuery.indexOf('?');
  const query = queryStart === -1 ? '' : pathAndQuery.slice(queryStart);
  const path = queryStart === -1 ? pathAndQuery : pathAndQuery.slice(0, queryStart);
  let key = '';
  try {
    key = '#' + decodeURIComponent(path);
  } catch {}
  if (key.length > 2 && key.endsWith('/')) key = key.slice(0, -1);
  if (Object.hasOwn(table, key)) {
    location.replace(table[key] + query + (section === '' ? '' : '#' + section));
  }
}
`;

export function legacyRedirectScript(table: Record<string, string>): string {
  const json = JSON.stringify(table).replaceAll('<', '\\u003c');
  return `<script>(() => {${SCRIPT_BODY.replace('TABLE', () => json)}})();</script>`;
}
