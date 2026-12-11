export const TEST_RULES = [
  {
    title: 'A unit test imports only its source',
    detail: 'Plus types and value kinds. Everything else it needs is a double.',
    tone: 'yellow',
  },
  {
    title: 'An integration test is bounded to its entry',
    detail: 'It may import that entry and the files the entry imports directly.',
    tone: 'pink',
  },
  {
    title: 'Mock the boundary, not the wrapper',
    detail: 'Fake fetch, console or an npm module, not the thin adapter around it. Guidance only.',
    tone: 'blue',
  },
];
