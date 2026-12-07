import type { ReactNode } from 'react';
import { SiteHeader } from '@/features/site/features/header/SiteHeader.tsx';
import { ThemeSwitch } from '@/features/site/features/theme-switch/ThemeSwitch.tsx';
import '@/features/site/orchestrators/site-screen-layout.css';

type SiteScreenLayoutProps = {
  children: ReactNode;
};

export function SiteScreenLayout({ children }: SiteScreenLayoutProps) {
  return (
    <div className="site-screen">
      <SiteHeader actions={<ThemeSwitch />} />
      {children}
    </div>
  );
}
