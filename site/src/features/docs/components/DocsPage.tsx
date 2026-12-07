import { useMemo } from 'react';
import type { DocEntry, DocsRoute } from '@/features/docs/DocsTypes.ts';
import { DocsArticle } from '@/features/docs/components/presenters/DocsArticle.tsx';
import { DocsNav } from '@/features/docs/components/presenters/DocsNav.tsx';
import { PACKAGES_INDEX } from '@/features/docs/configs/DocsConfig.ts';
import {
  useDocContent,
  useDocList,
  useDocTitles,
  usePackageCategories,
} from '@/features/docs/hooks/useDocs.ts';
import { useDiagrams } from '@/features/docs/hooks/useDiagrams.ts';
import { useNavDrawer } from '@/features/docs/hooks/useNavDrawer.ts';
import { useSectionTracking } from '@/features/docs/hooks/useSectionTracking.ts';
import { docHeadings } from '@/features/docs/lib/docHeadings.ts';
import { docNavGroups } from '@/features/docs/lib/docNavGroups.ts';
import { parseDocsRoute } from '@/features/docs/lib/parseDocsRoute.ts';
import { DOCS_ROUTE } from '@/shared/links/LinksConfig.ts';
import { useLocation } from '@/shared/location/useLocation.ts';
import '@/features/docs/docs.css';

type DocsViewProps = {
  route: DocsRoute;
};

type DocsNavPanelProps = {
  route: DocsRoute;
  entries: DocEntry[];
  markdown: string | undefined;
};

function currentPage(route: DocsRoute, visibleSection: string | undefined | null): DocsRoute {
  const section = visibleSection === null ? route.section : visibleSection;
  return section === undefined ? { source: route.source, path: route.path } : { ...route, section };
}

function DocsNavPanel({ route, entries, markdown }: DocsNavPanelProps) {
  const headings = useMemo(() => (markdown === undefined ? [] : docHeadings(markdown)), [markdown]);
  const slugs = useMemo(() => headings.map((heading) => heading.slug), [headings]);
  const visibleSection = useSectionTracking(route, slugs, markdown !== undefined);
  const categories = usePackageCategories(route.source.route === PACKAGES_INDEX.route);
  const drawer = useNavDrawer();
  return (
    <DocsNav
      groups={docNavGroups(entries, currentPage(route, visibleSection), headings, categories)}
      drawer={drawer}
    />
  );
}

function DocsView({ route }: DocsViewProps) {
  const entries = useDocTitles(useDocList(), route.source.route);
  const content = useDocContent(route.source, route.path);
  const markdown = content.status === 'ready' ? content.value : undefined;
  const diagrams = useDiagrams(markdown);
  const knownPaths = entries
    .filter((entry) => entry.sourceKey === route.source.key)
    .map((entry) => entry.path);
  return (
    <div className="docs">
      <DocsNavPanel route={route} entries={entries} markdown={markdown} />
      <DocsArticle
        content={content}
        source={route.source}
        path={route.path}
        knownPaths={knownPaths}
        diagrams={diagrams}
      />
    </div>
  );
}

export function DocsPage() {
  const { pathname, hash } = useLocation();
  const route = parseDocsRoute(pathname, hash);
  if (route === undefined) {
    return (
      <div className="docs">
        <p className="docs-status">
          This page does not exist. <a href={DOCS_ROUTE}>Back to the docs</a>.
        </p>
      </div>
    );
  }
  return <DocsView key={`${route.source.key}/${route.path}`} route={route} />;
}
