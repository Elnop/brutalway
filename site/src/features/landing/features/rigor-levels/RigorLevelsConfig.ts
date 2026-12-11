export const RIGOR_LEVELS = [
  {
    name: 'permissive',
    summary: 'The architecture, dead code and bug rules, with no size limit.',
    limits: ['no limit of size or style'],
    tone: 'paper',
  },
  {
    name: 'rigorous',
    summary: 'The same rules, plus size limits.',
    limits: ['50 lines per function', '300 lines per file', '120 columns'],
    tone: 'yellow',
  },
  {
    name: 'brutal',
    summary: 'The default, and the strictest.',
    limits: ['25 lines per function', '5 functions per file', '100 columns'],
    tone: 'pink',
  },
];

export const LEVEL_COMMAND = 'npm create brutal my-app -- --level rigorous';
