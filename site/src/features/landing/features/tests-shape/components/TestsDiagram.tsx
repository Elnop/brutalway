type TestBoxProps = {
  y: number;
  label: string;
  tone: 'yellow' | 'pink' | 'blue' | 'paper';
};

const BOX_HEIGHT = 56;
const BOX_WIDTH = 260;
const SOURCE_Y = 110;
const SOURCE_RIGHT = 190;
const TARGET_X = 290;

function TestBox({ y, label, tone }: TestBoxProps) {
  return (
    <g>
      <rect
        className={`tests-box tests-box-${tone}`}
        x={TARGET_X}
        y={y}
        width={BOX_WIDTH}
        height={BOX_HEIGHT}
      />
      <text className="tests-label" x={TARGET_X + BOX_WIDTH / 2} y={y + BOX_HEIGHT / 2}>
        {label}
      </text>
    </g>
  );
}

type MirrorArrowProps = {
  y: number;
};

function MirrorArrow({ y }: MirrorArrowProps) {
  return (
    <line
      className="tests-arrow"
      x1={SOURCE_RIGHT}
      y1={SOURCE_Y + BOX_HEIGHT / 2}
      x2={TARGET_X}
      y2={y + BOX_HEIGHT / 2}
      markerEnd="url(#tests-arrow-head)"
    />
  );
}

function ArrowHead() {
  return (
    <defs>
      <marker
        id="tests-arrow-head"
        viewBox="0 0 10 10"
        refX="9"
        refY="5"
        markerWidth="7"
        markerHeight="7"
        orient="auto-start-reverse"
      >
        <path className="tests-arrow-head" d="M0 0 L10 5 L0 10 z" />
      </marker>
    </defs>
  );
}

export function TestsDiagram() {
  return (
    <svg className="tests-svg" viewBox="0 0 560 300" role="img" aria-labelledby="tests-title">
      <title id="tests-title">
        A source file under src/ is mirrored at the same path by its unit test in test/unit/ and its
        integration test in test/integration/, and its double sits at the same path in
        test/support/mocks/. The end-to-end tests of test/e2e/ stand apart.
      </title>
      <ArrowHead />
      <MirrorArrow y={10} />
      <MirrorArrow y={80} />
      <MirrorArrow y={150} />
      <rect className="tests-box tests-box-yellow" x={10} y={SOURCE_Y} width={180} height={56} />
      <text className="tests-label" x={100} y={SOURCE_Y + BOX_HEIGHT / 2}>
        src/&lt;p&gt;
      </text>
      <TestBox y={10} label="test/unit/<p>" tone="pink" />
      <TestBox y={80} label="test/integration/<p>" tone="pink" />
      <TestBox y={150} label="test/support/mocks/<p>" tone="blue" />
      <TestBox y={234} label="test/e2e/" tone="paper" />
    </svg>
  );
}
