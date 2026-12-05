export type LocalFinding = {
  rule: 'broken-link' | 'broken-fragment' | 'missing-path';
  doc: string;
  line: number;
  target: string;
  message: string;
};
