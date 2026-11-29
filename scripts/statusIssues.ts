import { STATUS_OPTIONS } from './IssueStatusConfig.ts';
import type { IssueNode, IssueStatusState, StatusProject } from './IssueStatusTypes.ts';
import { graphql } from './githubCli.ts';
import { loadQuery } from './loadQuery.ts';

const MAINTAINERS = new Set(['OWNER', 'MEMBER', 'COLLABORATOR']);

const repository = process.env['GH_REPO'] ?? '';

export function loadIssue(number: number): IssueNode {
  const [owner, name] = repository.split('/');
  const answer: { data: { repository: { issue: IssueNode } } } = JSON.parse(
    graphql(loadQuery('issue', ['issueFields']), {
      owner: owner ?? '',
      name: name ?? '',
      number,
    }),
  );
  return answer.data.repository.issue;
}

export function loadOpenIssues(after?: string): IssueNode[] {
  const [owner, name] = repository.split('/');
  const answer: {
    data: {
      repository: {
        issues: { nodes: IssueNode[]; pageInfo: { hasNextPage: boolean; endCursor: string } };
      };
    };
  } = JSON.parse(
    graphql(
      loadQuery('openIssues', ['issueFields']),
      after === undefined
        ? { owner: owner ?? '', name: name ?? '' }
        : { owner: owner ?? '', name: name ?? '', after },
    ),
  );
  const page = answer.data.repository.issues;
  return page.pageInfo.hasNextPage
    ? [...page.nodes, ...loadOpenIssues(page.pageInfo.endCursor)]
    : page.nodes;
}

export function issueState(issue: IssueNode, project: StatusProject): IssueStatusState {
  const item = issue.projectItems.nodes.find((node) => node.project.id === project.id);
  const statusEvents = issue.timelineItems.nodes.filter(
    (event) => event.createdAt !== undefined && (event.label?.name ?? '') in STATUS_OPTIONS,
  );
  return {
    labels: issue.labels.nodes.map((label) => label.name),
    labelChangedAt: statusEvents.at(-1)?.createdAt,
    boardStatus: item?.fieldValueByName?.name,
    boardChangedAt: item?.fieldValueByName?.updatedAt,
    external: !MAINTAINERS.has(issue.authorAssociation),
  };
}
