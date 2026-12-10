// Pure scoring logic for ShipSignal. No Forge imports: unit-testable with node --test.
//
// Inputs are facts already fetched from Jira REST + Teamwork Graph.
// Unknown facts (null) are excluded and reported, never silently treated as good.

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

export function scoreShipSignal(facts) {
  const {
    hasAssignee,
    statusCategory, // 'new' | 'indeterminate' | 'done' | null
    priority, // 'Highest'|'High'|'Medium'|'Low'|'Lowest'|null
    dueInDays, // number | null (negative = overdue)
    openBlockers, // number | null
    totalLinks, // number | null
    daysSinceComment, // number | null
    commenters90d, // number | null (Teamwork Graph)
    goalsLinked, // number | null (Teamwork Graph)
    assigneeOpenWork, // number | null (Teamwork Graph)
    hasDescription,
    storyPoints, // number | null
  } = facts;

  const signals = [];
  const unknowns = [];
  let score = 100;

  const add = (label, delta, detail) => {
    score += delta;
    signals.push({ label, delta, detail });
  };
  const unknown = (label) => unknowns.push(label);

  if (hasAssignee === false) add('No assignee', -25, 'Nobody owns this work item yet.');
  else if (hasAssignee === true) add('Assignee set', 0, 'An owner is accountable for shipping.');
  else unknown('assignee');

  if (openBlockers == null) unknown('linked blockers');
  else if (openBlockers > 0) add('Open blockers', -15 * Math.min(openBlockers, 3), `${openBlockers} linked blocker(s) still open.`);
  else add('No open blockers', 0, totalLinks ? `${totalLinks} link(s), none blocking.` : 'No linked work items.');

  if (dueInDays == null) unknown('due date');
  else if (dueInDays < 0) add('Overdue', -20, `Due date passed ${Math.abs(dueInDays)} day(s) ago.`);
  else if (dueInDays <= 2 && statusCategory !== 'done') add('Due very soon', -10, `Due in ${dueInDays} day(s) and not done.`);
  else add('Due date ok', 0, `Due in ${dueInDays} day(s).`);

  if (daysSinceComment == null) unknown('comment recency');
  else if (daysSinceComment > 14) add('Stale discussion', -15, `No comment for ${daysSinceComment} days.`);
  else if (daysSinceComment > 7) add('Quiet discussion', -7, `Last comment ${daysSinceComment} days ago.`);
  else add('Active discussion', 0, `Last comment ${daysSinceComment} day(s) ago.`);

  if (commenters90d == null) unknown('Teamwork Graph commenters');
  else if (commenters90d === 0) add('No recent voices', -8, 'Teamwork Graph shows no commenters in 90 days.');
  else add('People engaged', 0, `${commenters90d} commenter(s) in the last 90 days (Teamwork Graph).`);

  if (goalsLinked == null) unknown('Teamwork Graph goals');
  else if (goalsLinked === 0) add('No linked goal', -8, 'Not connected to any Atlassian goal in Teamwork Graph.');
  else add('Goal connected', 0, `Linked to ${goalsLinked} goal(s) in Teamwork Graph.`);

  if (assigneeOpenWork == null) unknown('assignee workload');
  else if (assigneeOpenWork >= 15) add('Assignee overloaded', -15, `Assignee has ${assigneeOpenWork} open work items (Teamwork Graph).`);
  else if (assigneeOpenWork >= 8) add('Assignee busy', -7, `Assignee has ${assigneeOpenWork} open work items (Teamwork Graph).`);
  else add('Assignee capacity ok', 0, `Assignee has ${assigneeOpenWork} open work item(s) (Teamwork Graph).`);

  if (hasDescription === false) add('No description', -10, 'No description: reviewers lack context.');
  else if (hasDescription == null) unknown('description');

  if (storyPoints == null) unknown('estimate');
  else if (storyPoints >= 13) add('Large estimate', -8, `${storyPoints} story points: consider splitting.`);

  if ((priority === 'Highest' || priority === 'High') && statusCategory === 'new') {
    add('High priority, not started', -10, `${priority} priority but still in a To Do status.`);
  }

  score = clamp(Math.round(score), 0, 100);
  const grade = score >= 85 ? 'Ship-ready' : score >= 65 ? 'On track' : score >= 45 ? 'At risk' : 'Blocked / stale';
  const nextActions = signals
    .filter((s) => s.delta < 0)
    .sort((a, b) => a.delta - b.delta)
    .slice(0, 3)
    .map((s) => s.detail);

  return { score, grade, signals, unknowns, nextActions };
}
