import { useEffect, useRef, useState } from 'react';
import type { DocsRoute } from '@/features/docs/DocsTypes.ts';
import { docHref } from '@/features/docs/lib/docsUrls.ts';
import { revealCurrentNavItem } from '@/features/docs/lib/revealCurrentNavItem.ts';
import { sectionAtTop } from '@/features/docs/lib/sectionAtTop.ts';

type WrittenSection = { section: string | undefined } | undefined;

function scrollToSection(section: string | undefined, instant: boolean): void {
  const behavior = instant ? 'instant' : 'auto';
  if (section === undefined) window.scrollTo({ top: 0, left: 0, behavior });
  else document.getElementById(section)?.scrollIntoView({ behavior });
}

function trackVisibleSection(
  slugs: string[],
  setVisible: (section: string | undefined) => void,
): () => void {
  let frame = 0;
  function update() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => setVisible(sectionAtTop(slugs)));
  }
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener('scroll', update);
    window.removeEventListener('resize', update);
  };
}

function writeSectionHash(
  source: DocsRoute['source'],
  path: string,
  visible: string | undefined,
): void {
  const base = docHref(source, path);
  const target = visible === undefined ? base : `${base}#${visible}`;
  const { pathname, hash } = window.location;
  if (`${pathname}${hash}` !== target) {
    window.history.replaceState(window.history.state, '', target);
  }
  if (visible !== undefined) revealCurrentNavItem();
}

export function useSectionTracking(
  route: DocsRoute,
  slugs: string[],
  ready: boolean,
): string | undefined | null {
  const [visible, setVisible] = useState<string | undefined | null>(null);
  const written = useRef<WrittenSection>(undefined);
  const { section } = route;

  useEffect(() => {
    if (written.current !== undefined && written.current.section === section) return;
    const isInitialLoad = written.current === undefined;
    if (isInitialLoad && section === undefined && window.location.hash !== '') return;
    if (section === undefined || ready) scrollToSection(section, isInitialLoad);
  }, [section, ready]);

  useEffect(() => (ready ? trackVisibleSection(slugs, setVisible) : undefined), [slugs, ready]);

  useEffect(() => {
    if (!ready || visible === null) return;
    written.current = { section: visible };
    writeSectionHash(route.source, route.path, visible);
  }, [visible, ready, route.source, route.path]);

  return visible;
}
