import type { ReactElement, ReactNode } from 'react';

type HomeLinkProps = { label: string; onHome: () => void };

type EmptyFindingProps = {
  header: ReactNode;
  title: string;
  hint: string;
  home: HomeLinkProps;
};

function HomeLink({ label, onHome }: HomeLinkProps): ReactElement {
  return (
    <a
      href="#"
      onClick={(event) => {
        event.preventDefault();
        onHome();
      }}
    >
      {label}
    </a>
  );
}

export function EmptyFinding({ header, title, hint, home }: EmptyFindingProps): ReactElement {
  return (
    <div className="bg-app">
      {header}
      <main className="bg-find-empty">
        <h2 className="bg-find-empty-title">{title}</h2>
        <p>{hint}</p>
        <HomeLink label={home.label} onHome={home.onHome} />
      </main>
    </div>
  );
}
