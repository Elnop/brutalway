export const SITE_URL = 'https://brutalway.elnop.dev';

export const REPOSITORY_URL = 'https://github.com/Elnop/brutalway';

export const DOCS_ROUTE = '/docs';

export const TEMPLATES_ROUTE = '/templates';

export const PACKAGES_ROUTE = '/packages';

export const GRAPH_ROUTE = '/graph/';

export const GRAPH_FILE_ROUTE = `${GRAPH_ROUTE}?file`;

export const BRUTAL_GRAPH_CLI_DOC_ROUTE = '/packages/brutal-graph/README/#run-it';

export const DOCS_HOME_ROUTE = `${DOCS_ROUTE}/brutalway/README/`;

export const TEMPLATES_HOME_ROUTE = `${TEMPLATES_ROUTE}/all/README/`;

export const PACKAGES_HOME_ROUTE = `${PACKAGES_ROUTE}/packages/README/`;

export const SECTION_HOME_ROUTES: Record<string, string> = {
  [DOCS_ROUTE]: DOCS_HOME_ROUTE,
  [TEMPLATES_ROUTE]: TEMPLATES_HOME_ROUTE,
  [PACKAGES_ROUTE]: PACKAGES_HOME_ROUTE,
};

export const PAGE_ROUTES = [DOCS_ROUTE, TEMPLATES_ROUTE, PACKAGES_ROUTE];

export const NEW_ISSUE_URL = `${REPOSITORY_URL}/issues/new/choose`;

export const PULL_REQUESTS_URL = `${REPOSITORY_URL}/pulls`;

export const NPM_PACKAGE_URL = 'https://www.npmjs.com/package/';
