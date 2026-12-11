import '@/features/landing/features/stack-grid/stack-grid.css';
import { STACKS } from '@/features/landing/features/stack-grid/StackGridConfig.ts';
import { SiteLink } from '@/shared/features/site-link/SiteLink.tsx';

type StackCardProps = {
  stack: (typeof STACKS)[number];
};

function StackCard({ stack }: StackCardProps) {
  return (
    <article className={`stack-grid-card reveal reveal-flip tone-${stack.tone}`}>
      <h3>
        <SiteLink href={stack.url}>{stack.name}</SiteLink>
      </h3>
      <p>{stack.tools}</p>
      <p className="stack-grid-label">Ships with</p>
      <ul className="stack-grid-list">
        {stack.ships.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className="stack-grid-label">Options</p>
      <ul className="stack-grid-chips">
        {stack.options.map((option) => (
          <li key={option}>{option}</li>
        ))}
      </ul>
    </article>
  );
}

export function StackGrid() {
  return (
    <section id="stacks" className="stack-grid">
      <div className="stack-grid-inner container">
        <h2 className="section-title reveal reveal-from-left">Same todo list, every stack</h2>
        <div className="stack-grid-cards">
          {STACKS.map((stack) => (
            <StackCard key={stack.name} stack={stack} />
          ))}
        </div>
      </div>
    </section>
  );
}
