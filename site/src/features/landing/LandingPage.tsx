import { AuthorsSection } from '@/features/landing/features/authors/AuthorsSection.tsx';
import { AxiomGrid } from '@/features/landing/features/axiom-grid/AxiomGrid.tsx';
import { BeyondTemplate } from '@/features/landing/features/beyond/BeyondTemplate.tsx';
import { ErrorShowcase } from '@/features/landing/features/errors/components/ErrorShowcase.tsx';
import { Hero } from '@/features/landing/features/hero/Hero.tsx';
import { LayersDiagram } from '@/features/landing/features/layers/components/LayersDiagram.tsx';
import { NameOrigin } from '@/features/landing/features/name-origin/NameOrigin.tsx';
import { RigorLevels } from '@/features/landing/features/rigor-levels/RigorLevels.tsx';
import { StackGrid } from '@/features/landing/features/stack-grid/StackGrid.tsx';
import { TestsShape } from '@/features/landing/features/tests-shape/components/TestsShape.tsx';
import { useRevealOnScroll } from '@/features/landing/useRevealOnScroll.ts';

export function LandingPage() {
  useRevealOnScroll();
  return (
    <>
      <Hero />
      <NameOrigin />
      <AxiomGrid />
      <LayersDiagram />
      <TestsShape />
      <ErrorShowcase />
      <RigorLevels />
      <StackGrid />
      <BeyondTemplate />
      <AuthorsSection />
    </>
  );
}
