import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchIssues } from '@/app/prerender/content/issuesClient.ts';

function answer(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

const ISSUE = {
  number: 3,
  title: 'T',
  html_url: 'https://github.com/o/r/issues/3',
  state: 'closed',
  state_reason: 'completed',
  labels: [{ name: 'bug' }],
  parent_issue_url: 'https://api.github.com/repos/o/r/issues/2',
};

describe('fetchIssues', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('reads every page, drops pull requests and keeps what the roadmap needs', async () => {
    const firstPage = [
      ISSUE,
      ...Array.from({ length: 99 }, (_, index) => ({
        ...ISSUE,
        number: index + 100,
        pull_request: {},
      })),
    ];
    const secondPage = [
      {
        ...ISSUE,
        number: 4,
        state: 'open',
        state_reason: null,
        labels: [],
        parent_issue_url: null,
      },
    ];
    const fetchMock = vi.fn<(url: string) => Promise<Response>>(async (url) =>
      answer(url.endsWith('page=1') ? firstPage : secondPage),
    );
    vi.stubGlobal('fetch', fetchMock);
    const issues = await fetchIssues('o/r', undefined, new AbortController().signal);
    expect(issues.map((issue) => issue.number)).toStrictEqual([3, 4]);
    expect(issues[0]).toStrictEqual({
      number: 3,
      title: 'T',
      url: 'https://github.com/o/r/issues/3',
      closed: true,
      completed: true,
      labels: ['bug'],
      parent: 2,
    });
    expect(fetchMock.mock.calls.map(([url]) => url)).toStrictEqual([
      'https://api.github.com/repos/o/r/issues?state=all&per_page=100&page=1',
      'https://api.github.com/repos/o/r/issues?state=all&per_page=100&page=2',
    ]);
  });

  it('sends the token when there is one', async () => {
    const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>(async () =>
      answer([]),
    );
    vi.stubGlobal('fetch', fetchMock);
    await fetchIssues('o/r', 'secret', new AbortController().signal);
    expect(fetchMock.mock.calls[0]?.[1].headers).toStrictEqual({ Authorization: 'Bearer secret' });
  });

  it('fails on a non-ok status with the hint', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => answer({ message: 'rate limited' }, 403)),
    );
    await expect(fetchIssues('o/r', undefined, new AbortController().signal)).rejects.toThrow(
      'GitHub answered 403 for the issues of o/r: set GITHUB_TOKEN',
    );
  });

  it('fails when the answer is not a list', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => answer({ message: 'x' })),
    );
    await expect(fetchIssues('o/r', undefined, new AbortController().signal)).rejects.toThrow(
      'something other than a list',
    );
  });
});
