import Markdown, { defaultUrlTransform } from 'react-markdown';
import type { Components } from 'react-markdown';
import rehypeSlug from 'rehype-slug';
import remarkGfm from 'remark-gfm';
import { DocsCodeBlock } from '@/features/docs/components/presenters/DocsCodeBlock.tsx';
import type { DocSource } from '@/features/docs/DocsTypes.ts';
import { docSourceUrl } from '@/features/docs/lib/docsUrls.ts';
import { repositoryPath } from '@/features/docs/lib/githubUrls.ts';
import { resolveDocUrl } from '@/features/docs/lib/resolveDocUrl.ts';
import { NEW_ISSUE_URL, NPM_PACKAGE_URL } from '@/shared/features/links/LinksConfig.ts';
import { SiteLink } from '@/shared/features/site-link/SiteLink.tsx';

function markdownComponents(diagrams: Map<string, string>): Components {
  return {
    a: ({ node: _node, ...props }) => <SiteLink {...props} />,
    pre: (props) => <DocsCodeBlock {...props} diagrams={diagrams} />,
  };
}

type DocsArticleProps = {
  markdown: string;
  source: DocSource;
  path: string;
  knownPaths: string[];
  diagrams: Map<string, string>;
};

type DocsMarkdownProps = {
  markdown: string;
  source: DocSource;
  path: string;
  knownPaths: string[];
  diagrams: Map<string, string>;
};

function DocsMarkdown({ markdown, source, path, knownPaths, diagrams }: DocsMarkdownProps) {
  return (
    <Markdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeSlug]}
      components={markdownComponents(diagrams)}
      urlTransform={(url, attribute) =>
        defaultUrlTransform(resolveDocUrl({ url, attribute, source, docPath: path, knownPaths }))
      }
    >
      {markdown}
    </Markdown>
  );
}

function sourceLabelOf(source: DocSource, path: string): string {
  return path === source.roadmap
    ? `${source.repo} issues`
    : `${source.repo}/${repositoryPath(source, path)}`;
}

type DocsArticleFooterProps = {
  source: DocSource;
  path: string;
};

function DocsArticleFooter({ source, path }: DocsArticleFooterProps) {
  return (
    <footer className="docs-article-footer">
      <p className="docs-source">
        <SiteLink href={docSourceUrl(source, path)}>
          {sourceLabelOf(source, path)} on GitHub
        </SiteLink>
        {source.npmPackage !== undefined && (
          <SiteLink href={`${NPM_PACKAGE_URL}${source.npmPackage}`}>
            {source.npmPackage} on npm
          </SiteLink>
        )}
      </p>
      <p className="docs-contribute">
        Something wrong or missing on this page?{' '}
        <SiteLink href={NEW_ISSUE_URL}>Open an issue</SiteLink>, or fix it in a pull request from
        the GitHub page above.
      </p>
    </footer>
  );
}

export function DocsArticle({ markdown, source, path, knownPaths, diagrams }: DocsArticleProps) {
  return (
    <article className="docs-article">
      <DocsMarkdown
        markdown={markdown}
        source={source}
        path={path}
        knownPaths={knownPaths}
        diagrams={diagrams}
      />
      <DocsArticleFooter source={source} path={path} />
    </article>
  );
}
