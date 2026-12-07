import { DOCS_ROUTE } from '@/shared/links/LinksConfig.ts';

export function NotFoundPage() {
  return (
    <div className="docs">
      <p className="docs-status">
        This page does not exist. <a href={`${DOCS_ROUTE}/brutalway/README/`}>Back to the docs</a>.
      </p>
    </div>
  );
}
