import '@/features/landing/features/stack-grid/stack-grid.css';
import { TEMPLATES_ROUTE } from '@/shared/features/links/LinksConfig.ts';
import { SiteLink } from '@/shared/features/site-link/SiteLink.tsx';

const stacks = [
  {
    name: 'template-vite',
    status: 'Ready',
    tools: 'Vite, React, zustand, Vitest, Playwright',
    tone: 'yellow',
    url: `${TEMPLATES_ROUTE}/vite/README/`,
  },
  {
    name: 'template-fastify',
    status: 'Ready',
    tools: 'Fastify, Zod, node:sqlite, node:test, Swagger UI',
    tone: 'pink',
    url: `${TEMPLATES_ROUTE}/fastify/README/`,
  },
  {
    name: 'template-package',
    status: 'Ready',
    tools: 'npm package with a bin, tsdown, node:test, changesets',
    tone: 'blue',
    url: `${TEMPLATES_ROUTE}/package/README/`,
  },
  {
    name: 'template-next',
    status: 'Ready',
    tools: 'Next.js App Router, React, zustand, Vitest, Playwright',
    tone: 'ink',
    url: `${TEMPLATES_ROUTE}/next/README/`,
  },
  {
    name: 'template-react-native',
    status: 'Ready',
    tools: 'Expo, Expo Router, React Native, zustand, Jest',
    tone: 'ink',
    url: `${TEMPLATES_ROUTE}/react-native/README/`,
  },
];

type StackCardProps = {
  stack: (typeof stacks)[number];
};

function StackCard({ stack }: StackCardProps) {
  return (
    <article className={`stack-grid-card reveal reveal-flip tone-${stack.tone}`}>
      <p className="stack-grid-status">{stack.status}</p>
      <h3>
        {stack.url === undefined ? stack.name : <SiteLink href={stack.url}>{stack.name}</SiteLink>}
      </h3>
      <p>{stack.tools}</p>
    </article>
  );
}

export function StackGrid() {
  return (
    <section id="stacks" className="stack-grid">
      <div className="stack-grid-inner container">
        <h2 className="section-title reveal reveal-from-left">Same todo list, every stack</h2>
        <div className="stack-grid-cards">
          {stacks.map((stack) => (
            <StackCard key={stack.name} stack={stack} />
          ))}
        </div>
      </div>
    </section>
  );
}
