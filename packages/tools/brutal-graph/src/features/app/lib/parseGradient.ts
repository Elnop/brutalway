const LINEAR = /^linear-gradient\(/u;
const COLOR = /rgba?\([^)]*\)/gu;

export function parseGradient(css: string): [string, string] | null {
  const colors = LINEAR.test(css) ? css.match(COLOR) : null;
  const first = colors?.[0];
  const last = colors?.at(-1);
  return first === undefined || last === undefined || first === last ? null : [first, last];
}
