import { DOCS_HOME_ROUTE } from '@/shared/features/links/LinksConfig.ts';

export function NotFoundPage() {
  return (
    <div className="docs">
      <p className="docs-status">
        This page does not exist. <a href={DOCS_HOME_ROUTE}>Back to the docs</a>.
      </p>
    </div>
  );
}
