import '@/features/landing/features/tests-shape/tests-shape.css';
import { TestsDiagram } from '@/features/landing/features/tests-shape/components/TestsDiagram.tsx';
import { TEST_RULES } from '@/features/landing/features/tests-shape/TestsShapeConfig.ts';

type TestRuleProps = {
  rule: (typeof TEST_RULES)[number];
};

function TestRule({ rule }: TestRuleProps) {
  return (
    <li className={`tests-rule reveal reveal-flip tone-${rule.tone}`}>
      <h3>{rule.title}</h3>
      <p>{rule.detail}</p>
    </li>
  );
}

export function TestsShape() {
  return (
    <section id="tests" className="tests container">
      <h2 className="section-title reveal reveal-from-left">Tests have a shape too</h2>
      <p className="tests-intro">
        <code>src/</code> is mirrored at the same path by <code>test/unit/</code> and{' '}
        <code>test/integration/</code>. A double of a source file sits at the same path in{' '}
        <code>test/support/mocks/</code>, typed against the real module, and the end-to-end tests
        live in <code>test/e2e/</code>. check-tree and dependency-cruiser fail the check on any
        other layout or import.
      </p>
      <div className="tests-figure reveal reveal-stamp">
        <TestsDiagram />
      </div>
      <ul className="tests-rules">
        {TEST_RULES.map((rule) => (
          <TestRule key={rule.title} rule={rule} />
        ))}
      </ul>
    </section>
  );
}
