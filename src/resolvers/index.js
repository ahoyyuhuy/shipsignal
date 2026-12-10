import ResolverModule from '@forge/resolver';
const Resolver = ResolverModule.default?.default || ResolverModule.default || ResolverModule;
import api, { route } from '@forge/api';
import { twgAll, Q, userAri, workItemAri } from '../twg.js';
import { scoreShipSignal } from '../score.js';

const resolver = new Resolver();
const DAY = 86400000;
const daysBetween = (a, b) => Math.floor((a - b) / DAY);

resolver.define('getShipSignal', async ({ context }) => {
  const issueId = context && context.extension && context.extension.issue && context.extension.issue.id;
  const cloudId = context && context.cloudId;
  if (!issueId) return { error: 'Open ShipSignal from a Jira work item.' };

  const fields = 'summary,status,assignee,priority,duedate,issuelinks,description,customfield_10016,comment,updated';
  const res = await api.asUser().requestJira(route`/rest/api/3/issue/${issueId}?fields=${fields}`);
  if (!res.ok) return { error: `Could not read this work item (${res.status}).` };
  const issue = await res.json();
  const f = issue.fields || {};
  const now = Date.now();
  const notes = [];

  const links = Array.isArray(f.issuelinks) ? f.issuelinks : [];
  const openBlockers = links.filter((l) => {
    const inward = l.inwardIssue;
    const type = (l.type && (l.type.inward || '')) || '';
    if (!inward || !/blocked by/i.test(type)) return false;
    const cat = inward.fields && inward.fields.status && inward.fields.status.statusCategory && inward.fields.status.statusCategory.key;
    return cat !== 'done';
  }).length;

  const comments = (f.comment && f.comment.comments) || [];
  const lastComment = comments.length ? Date.parse(comments[comments.length - 1].created) : null;

  // Teamwork Graph enrichment. Every failure degrades to "unknown", never to a fake good score.
  let commenters90d = null;
  let goalsLinked = null;
  let assigneeOpenWork = null;
  const goalNames = [];

  if (cloudId) {
    const ari = workItemAri(cloudId, issue.id);
    const [c, g] = await Promise.all([
      twgAll('workItemComments', Q.workItemComments, { id: ari, since: 'P90D' }, 'jiraWorkItemComments'),
      twgAll('workItemGoals', Q.workItemGoals, { id: ari }, 'jiraWorkItemGoals'),
    ]);
    if (c.ok) commenters90d = new Set(c.nodes.map((n) => n.author && n.author.name).filter(Boolean)).size;
    else notes.push(`Teamwork Graph comments unreadable: ${c.error}`);
    if (g.ok) {
      goalsLinked = g.nodes.length;
      for (const n of g.nodes) if (n.name) goalNames.push(n.name);
    } else notes.push(`Teamwork Graph goals unreadable: ${g.error}`);
  } else {
    notes.push('No cloudId in context: Teamwork Graph skipped.');
  }

  const assigneeId = f.assignee && f.assignee.accountId;
  if (assigneeId) {
    const w = await twgAll('assignedWork', Q.assignedWork, { userId: userAri(assigneeId) }, 'atlassianUserAssignedJiraWorkItems');
    if (w.ok) {
      assigneeOpenWork = w.nodes.filter((n) => !/^(done|closed|resolved)$/i.test((n.status && n.status.name) || '')).length;
      if (!w.complete) notes.push('Assignee workload may be higher (more graph pages exist).');
    } else notes.push(`Teamwork Graph workload unreadable: ${w.error}`);
  }

  const result = scoreShipSignal({
    hasAssignee: Boolean(f.assignee),
    statusCategory: (f.status && f.status.statusCategory && f.status.statusCategory.key) || null,
    priority: (f.priority && f.priority.name) || null,
    dueInDays: f.duedate ? daysBetween(Date.parse(f.duedate), now) : null,
    openBlockers,
    totalLinks: links.length,
    daysSinceComment: lastComment ? daysBetween(now, lastComment) : null,
    commenters90d,
    goalsLinked,
    assigneeOpenWork,
    hasDescription: Boolean(f.description),
    storyPoints: typeof f.customfield_10016 === 'number' ? f.customfield_10016 : null,
  });

  return {
    issueKey: issue.key,
    summary: f.summary || '',
    status: (f.status && f.status.name) || null,
    assignee: (f.assignee && f.assignee.displayName) || null,
    goalNames,
    notes,
    ...result,
  };
});

export const handler = resolver.getDefinitions();
