import { useMemo } from 'react';
import type {
  DocEntry,
  DocsPageData,
  DocsRoute,
  PackageCategory,
} from '@/features/docs/DocsTypes.ts';
import { DocsArticle } from '@/features/docs/components/presenters/DocsArticle.tsx';
import { DocsNav } from '@/features/docs/components/presenters/DocsNav.tsx';
import { useDiagrams } from '@/features/docs/hooks/useDiagrams.ts';
import { useNavDrawer } from '@/features/docs/hooks/useNavDrawer.ts';
import { useSectionTracking } from '@/features/docs/hooks/useSectionTracking.ts';
import { docHeadings } from '@/features/docs/lib/docHeadings.ts';
import { docNavGroups } from '@/features/docs/lib/docNavGroups.ts';
import { parseDocsRoute } from '@/features/docs/lib/parseDocsRoute.ts';
import { DOCS_HOME_ROUTE } from '@/shared/features/links/LinksConfig.ts';
import { useLocation } from '@/shared/features/location/useLocation.ts';
import '@/features/docs/docs.css';

type DocsPageProps = {
  data: DocsPageData;
};

type DocsViewProps = {
  route: DocsRoute;
  data: DocsPageData;
};

type DocsNavPanelProps = {
  route: DocsRoute;
  entries: DocEntry[];
  categories: PackageCategory[];
  markdown: string;
};

function currentPage(route: DocsRoute, visibleSection: string | undefined | null): DocsRoute {
  const section = visibleSection === null ? route.section : visibleSection;
  return section === undefined ? { source: route.source, path: route.path } : { ...route, section };
}

function DocsNavPanel({ route, entries, categories, markdown }: DocsNavPanelProps) {
  const headings = useMemo(() => docHeadings(markdown), [markdown]);
  const slugs = useMemo(() => headings.map((heading) => heading.slug), [headings]);
  const visibleSection = useSectionTracking(route, slugs, true);
  const drawer = useNavDrawer();
  return (
    <DocsNav
      groups={docNavGroups(entries, currentPage(route, visibleSection), headings, categories)}
      drawer={drawer}
    />
  );
}

function DocsView({ route, data }: DocsViewProps) {
  const { entries, categories, markdown } = data;
  const diagrams = useDiagrams(markdown);
  const knownPaths = entries
    .filter((entry) => entry.sourceKey === route.source.key)
    .map((entry) => entry.path);
  return (
    <div className="docs">
      <DocsNavPanel route={route} entries={entries} categories={categories} markdown={markdown} />
      <DocsArticle
        markdown={markdown}
        source={route.source}
        path={route.path}
        knownPaths={knownPaths}
        diagrams={diagrams}
      />
    </div>
  );
}

export function DocsPage({ data }: DocsPageProps) {
  const { pathname, hash } = useLocation();
  const route = parseDocsRoute(pathname, hash);
  if (route === undefined) {
    return (
      <div className="docs">
        <p className="docs-status">
          This page does not exist. <a href={DOCS_HOME_ROUTE}>Back to the docs</a>.
        </p>
      </div>
    );
  }
  return <DocsView key={`${route.source.key}/${route.path}`} route={route} data={data} />;
}
