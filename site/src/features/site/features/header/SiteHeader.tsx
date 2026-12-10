import { useRef } from 'react';
import type { ReactNode } from 'react';
import { useHideOnScrollDown } from '@/features/site/features/header/useHideOnScrollDown.ts';
import {
  DOCS_HOME_ROUTE,
  GRAPH_ROUTE,
  NEW_ISSUE_URL,
  PACKAGES_HOME_ROUTE,
  REPOSITORY_URL,
  TEMPLATES_HOME_ROUTE,
} from '@/shared/features/links/LinksConfig.ts';
import '@/features/site/features/header/header.css';
import { SiteLink } from '@/shared/features/site-link/SiteLink.tsx';

type SiteHeaderProps = {
  actions: ReactNode;
};

function SiteLogo() {
  return (
    <a href="/#top" className="site-header-logo">
      <svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true">
        <rect x="9" y="9" width="27" height="27" fill="#ffe98f" stroke="#111111" strokeWidth="3" />
        <rect x="2" y="2" width="27" height="27" fill="#111111" />
        <text
          x="15.5"
          y="23"
          textAnchor="middle"
          fontFamily="Space Grotesk, sans-serif"
          fontWeight="700"
          fontSize="19"
          fill="#fffdf5"
        >
          B
        </text>
      </svg>
      brutalway
    </a>
  );
}

export function SiteHeader({ actions }: SiteHeaderProps) {
  const headerRef = useRef<HTMLElement>(null);
  const isHidden = useHideOnScrollDown(headerRef);
  return (
    <header ref={headerRef} className={isHidden ? 'site-header is-hidden' : 'site-header'}>
      <nav aria-label="Main" className="site-header-nav container">
        <SiteLogo />
        <div className="site-header-links">
          <a href={DOCS_HOME_ROUTE}>Docs</a>
          <a href={TEMPLATES_HOME_ROUTE}>Templates</a>
          <a href={PACKAGES_HOME_ROUTE}>Packages</a>
          <a href={GRAPH_ROUTE}>Graph</a>
          <SiteLink href={REPOSITORY_URL}>GitHub</SiteLink>
          <SiteLink href={NEW_ISSUE_URL}>Contribute</SiteLink>
        </div>
        <div className="site-header-actions">{actions}</div>
      </nav>
    </header>
  );
}
