const LEGACY_REDIRECT_PLACEHOLDER = '<!--legacy-redirect-->';
const HEAD_PLACEHOLDER = '<!--head-->';
const APP_PLACEHOLDER = '<!--app-->';
const PAGE_DATA_PLACEHOLDER = '<!--page-data-->';

type TemplateParts = {
  head: string;
  app: string;
  pageData: string;
  legacyScript: string;
};

function replacePlaceholder(template: string, placeholder: string, replacement: string): string {
  if (!template.includes(placeholder)) {
    throw new Error(`The HTML template has no ${placeholder} placeholder.`);
  }
  return template.replace(placeholder, () => replacement);
}

function pageDataScript(pageData: string): string {
  return pageData === ''
    ? ''
    : `<script type="application/json" id="page-data">${pageData}</script>`;
}

export function fillTemplate(template: string, parts: TemplateParts): string {
  const withLegacy = replacePlaceholder(template, LEGACY_REDIRECT_PLACEHOLDER, parts.legacyScript);
  const withHead = replacePlaceholder(withLegacy, HEAD_PLACEHOLDER, parts.head);
  const withApp = replacePlaceholder(withHead, APP_PLACEHOLDER, parts.app);
  return replacePlaceholder(withApp, PAGE_DATA_PLACEHOLDER, pageDataScript(parts.pageData));
}
