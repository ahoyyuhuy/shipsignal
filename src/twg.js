// Teamwork Graph client (curated queries only, as the viewing user).
// Facts learned from Atlassian docs / community tutorial, Oct 2026:
// - Operation names must look like company_operation (company >=3 chars, operation >=4),
//   otherwise the API returns HTTP 200 with a DataFetchingException.
// - Curated connections cap `first` at 25; page with `after`.
// - Errors can arrive with HTTP 200, so check `errors`, not only res.ok.
// - Rows are permission-filtered for the authenticated user.
import api from '@forge/api';

const PREFIX = 'shipsignal_';
const PAGE = 25;
const TRANSIENT = /RATE_LIMIT|THROTTL|429|502|503|504/i;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const userAri = (accountId) => `ari:cloud:identity::user/${accountId}`;
export const workItemAri = (cloudId, issueId) => `ari:cloud:jira:${cloudId}:issue/${issueId}`;

export async function twg(opName, query, variables) {
  const operationName = PREFIX + opName;
  const text = query.replace('query OP', `query ${operationName}`);
  for (let attempt = 0; ; attempt++) {
    let status = 0;
    let json = null;
    try {
      const res = await api.asUser().requestTeamworkGraph(text, variables, operationName);
      status = res.status;
      json = await res.json().catch(() => null);
    } catch (e) {
      json = { errors: [{ message: String((e && e.message) || e) }] };
    }
    const errors = Array.isArray(json && json.errors) ? json.errors : [];
    const firstError = errors[0]
      ? String(errors[0].message || 'graph error').slice(0, 160)
      : status >= 400
        ? `http-${status}`
        : null;
    if (!firstError && json && json.data) return { ok: true, data: json.data };
    if (attempt < 2 && TRANSIENT.test(`${firstError} ${status}`)) {
      await sleep(300 * 2 ** attempt);
      continue;
    }
    return { ok: false, error: firstError || 'no-data' };
  }
}

export async function twgAll(opName, query, variables, field, maxPages = 4) {
  const nodes = [];
  let after = null;
  for (let page = 0; page < maxPages; page++) {
    const r = await twg(opName, query, { ...variables, first: PAGE, after });
    if (!r.ok) return { ok: nodes.length > 0, nodes, complete: false, error: r.error };
    const conn = r.data && r.data[field];
    if (!conn || !Array.isArray(conn.edges)) return { ok: false, nodes, complete: false, error: 'no-connection' };
    for (const e of conn.edges) if (e && e.node) nodes.push(e.node);
    if (!conn.pageInfo || !conn.pageInfo.hasNextPage || !conn.pageInfo.endCursor) {
      return { ok: true, nodes, complete: true };
    }
    after = conn.pageInfo.endCursor;
  }
  return { ok: true, nodes, complete: false, error: 'more-pages-exist' };
}

export const Q = {
  workItemComments: `query OP($id: ID!, $since: String!, $first: Int, $after: String) {
    jiraWorkItemComments(id: $id, since: $since, first: $first, after: $after) {
      edges { node { ... on JiraWorkItemComment { createdAt author { name } } } }
      pageInfo { hasNextPage endCursor }
    }
  }`,
  workItemGoals: `query OP($id: ID!, $first: Int, $after: String) {
    jiraWorkItemGoals(id: $id, first: $first, after: $after) {
      edges { node { ... on AtlassianGoal { name url } } }
      pageInfo { hasNextPage endCursor }
    }
  }`,
  assignedWork: `query OP($userId: ID!, $first: Int, $after: String) {
    atlassianUserAssignedJiraWorkItems(userId: $userId, first: $first, after: $after) {
      edges { node { ... on JiraWorkItem { key status { name } } } }
      pageInfo { hasNextPage endCursor }
    }
  }`,
};
