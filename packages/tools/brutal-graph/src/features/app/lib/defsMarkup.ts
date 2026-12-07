import type { SvgDefs } from '#src/features/app/AppTypes.ts';

const ARROW_ATTRIBUTES =
  'viewBox="0 0 12 9" refX="12" refY="4.5" markerWidth="12" markerHeight="9"';
const ARROW_SPACE = 'markerUnits="userSpaceOnUse" orient="auto"';
const ARROW_PATH = 'M0,0 L12,4.5 L0,9 Z';

function gradientMarkup([key, id]: [string, string]): string {
  const [from, to] = key.split('|');
  const stops = `<stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>`;
  return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">${stops}</linearGradient>`;
}

function arrowMarkup([color, id]: [string, string]): string {
  const path = `<path d="${ARROW_PATH}" fill="${color}"/>`;
  return `<marker id="${id}" ${ARROW_ATTRIBUTES} ${ARROW_SPACE}>${path}</marker>`;
}

export function defsMarkup(defs: SvgDefs): string {
  return [...defs.gradients]
    .map(gradientMarkup)
    .concat([...defs.arrows].map(arrowMarkup))
    .join('');
}
