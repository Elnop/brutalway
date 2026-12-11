import { DOCS_ROUTE } from '@/shared/features/links/LinksConfig.ts';
import { LayersArrows } from '@/features/landing/features/layers/components/LayersArrows.tsx';
import '@/features/landing/features/layers/layers.css';

type LayerBoxProps = {
  x: number;
  y: number;
  width: number;
  label: string;
  tone: 'yellow' | 'pink' | 'blue';
};

const BOX_HEIGHT = 56;

function LayerBox({ x, y, width, label, tone }: LayerBoxProps) {
  return (
    <g>
      <rect
        className={`layers-box layers-box-${tone}`}
        x={x}
        y={y}
        width={width}
        height={BOX_HEIGHT}
      />
      <text className="layers-label" x={x + width / 2} y={y + BOX_HEIGHT / 2}>
        {label}
      </text>
    </g>
  );
}

function Diagram() {
  return (
    <svg className="layers-svg" viewBox="0 0 440 360" role="img" aria-labelledby="layers-title">
      <title id="layers-title">
        src/app imports the features todo-list and todo-stats of the domain src/domains/todos, both
        import its shared feature src/domains/todos/shared/features/todos, and they never import
        each other
      </title>
      <LayersArrows />
      <LayerBox x={120} y={10} width={200} label="src/app/" tone="yellow" />
      <LayerBox x={10} y={150} width={170} label="todo-list/" tone="pink" />
      <LayerBox x={260} y={150} width={170} label="todo-stats/" tone="pink" />
      <LayerBox x={20} y={290} width={400} label="todos/shared/features/todos/" tone="blue" />
    </svg>
  );
}

export function LayersDiagram() {
  return (
    <section id="layers" className="layers container">
      <h2 className="section-title reveal reveal-from-left">Imports only go down</h2>
      <p className="layers-intro">
        <code>src/</code> has four layers: <code>app/</code>, then <code>features/</code> and{' '}
        <code>domains/</code>, then <code>shared/</code>. A layer imports only the layers below it.
        Two features never import each other: what they share goes down into a shared feature, a
        folder of <code>shared/features/</code>, in <code>src/</code> or in a domain.
        dependency-cruiser fails the check on any other import.
      </p>
      <p>
        A domain groups features around a private <code>shared/</code>, as in the diagram.
      </p>
      <div className="layers-figure reveal reveal-stamp">
        <Diagram />
      </div>
      <p>
        <a href={`${DOCS_ROUTE}/brutalway/docs/reference/rules/#layers`}>
          The layers in the common rules
        </a>
      </p>
    </section>
  );
}
