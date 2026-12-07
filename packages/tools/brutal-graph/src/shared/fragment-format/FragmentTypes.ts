export type FragmentRecord = Record<string, string[]>;

export type ParsedFragment = { view: string; record: FragmentRecord };

export type LinkBinding = {
  view: string;
  fragment: string;
  revision: number;
  onWrite: (mode: 'push' | 'replace', fragment: string) => void;
  onIgnored: (items: string[], cleanedFragment: string) => void;
};
