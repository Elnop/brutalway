export type Edge = { from: number; to: number };

export type Walk = {
  order: number[];
  low: number[];
  onStack: boolean[];
  stack: number[];
  component: number[];
  counter: number;
  componentCount: number;
};

export type Frame = { node: number; next: number };
