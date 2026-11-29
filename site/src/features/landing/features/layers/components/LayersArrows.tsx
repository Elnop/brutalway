type ImportArrowProps = {
  from: [number, number];
  to: [number, number];
};

function ImportArrow({ from, to }: ImportArrowProps) {
  return (
    <line
      className="layers-arrow"
      x1={from[0]}
      y1={from[1]}
      x2={to[0]}
      y2={to[1]}
      markerEnd="url(#layers-arrow-head)"
    />
  );
}

function ForbiddenImport() {
  return (
    <g>
      <line className="layers-forbidden" x1={182} y1={178} x2={258} y2={178} />
      <path className="layers-cross" d="M210 166 L230 190 M230 166 L210 190" />
    </g>
  );
}

function ArrowHead() {
  return (
    <defs>
      <marker
        id="layers-arrow-head"
        viewBox="0 0 10 10"
        refX="9"
        refY="5"
        markerWidth="7"
        markerHeight="7"
        orient="auto-start-reverse"
      >
        <path className="layers-arrow-head" d="M0 0 L10 5 L0 10 z" />
      </marker>
    </defs>
  );
}

export function LayersArrows() {
  return (
    <>
      <ArrowHead />
      <ImportArrow from={[190, 68]} to={[95, 148]} />
      <ImportArrow from={[250, 68]} to={[345, 148]} />
      <ImportArrow from={[95, 208]} to={[190, 288]} />
      <ImportArrow from={[345, 208]} to={[250, 288]} />
      <ForbiddenImport />
    </>
  );
}
