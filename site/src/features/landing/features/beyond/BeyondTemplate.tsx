import '@/features/landing/features/beyond/beyond-template.css';
import {
  BEYOND_CARDS,
  BEYOND_LINKS,
} from '@/features/landing/features/beyond/BeyondTemplateConfig.ts';
import type { BeyondCard } from '@/features/landing/features/beyond/BeyondTemplateTypes.ts';

type BeyondCardViewProps = {
  card: BeyondCard;
};

function BeyondCardView({ card }: BeyondCardViewProps) {
  return (
    <article className={`beyond-template-card reveal reveal-flip tone-${card.tone}`}>
      <h3>{card.title}</h3>
      <p>{card.detail}</p>
      <pre className="terminal beyond-template-command">{card.command}</pre>
      <ul className="beyond-template-links">
        {BEYOND_LINKS[card.id]?.map((link) => (
          <li key={link.href}>
            <a href={link.href}>{link.label}</a>
          </li>
        ))}
      </ul>
    </article>
  );
}

export function BeyondTemplate() {
  return (
    <section id="beyond" className="beyond-template container">
      <h2 className="section-title reveal reveal-from-left">Beyond the template</h2>
      <div className="beyond-template-cards">
        {BEYOND_CARDS.map((card) => (
          <BeyondCardView key={card.id} card={card} />
        ))}
      </div>
    </section>
  );
}
