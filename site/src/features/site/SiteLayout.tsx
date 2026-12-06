import type { ReactNode } from 'react';
import { SiteFooter } from '@/features/site/features/footer/SiteFooter.tsx';
import { SiteHeader } from '@/features/site/features/header/SiteHeader.tsx';
import { ThemeSwitch } from '@/features/site/features/theme-switch/ThemeSwitch.tsx';

type SiteLayoutProps = {
  children: ReactNode;
};

export function SiteLayout({ children }: SiteLayoutProps) {
  return (
    <>
      <SiteHeader actions={<ThemeSwitch />} />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
