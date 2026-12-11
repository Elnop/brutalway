import '@/features/landing/features/rigor-levels/rigor-levels.css';
import {
  LEVEL_COMMAND,
  RIGOR_LEVELS,
} from '@/features/landing/features/rigor-levels/RigorLevelsConfig.ts';
import { CommandLine } from '@/shared/features/command-line/CommandLine.tsx';

type LevelCardProps = {
  level: (typeof RIGOR_LEVELS)[number];
};

function LevelCard({ level }: LevelCardProps) {
  return (
    <article className={`rigor-levels-card reveal reveal-flip tone-${level.tone}`}>
      <h3>{level.name}</h3>
      <p>{level.summary}</p>
      <ul className="rigor-levels-limits">
        {level.limits.map((limit) => (
          <li key={limit}>{limit}</li>
        ))}
      </ul>
    </article>
  );
}

export function RigorLevels() {
  return (
    <section id="levels" className="rigor-levels container">
      <div className="rigor-levels-intro reveal reveal-from-left">
        <h2 className="section-title">Pick your rigor</h2>
        <p>
          Three levels, chosen when the project is created and changed later in{' '}
          <code>oxlint.config.ts</code>. The architecture, dead code and bug checks are the same at
          every level: only the size and style limits change. On the front ends, the level also sets
          the default of <code>--i18n</code>: <code>en</code> for brutal, <code>none</code> for the
          other two.
        </p>
      </div>
      <div className="rigor-levels-cards">
        {RIGOR_LEVELS.map((level) => (
          <LevelCard key={level.name} level={level} />
        ))}
      </div>
      <div className="rigor-levels-command reveal">
        <CommandLine shadow="yellow" command={LEVEL_COMMAND} />
      </div>
    </section>
  );
}
