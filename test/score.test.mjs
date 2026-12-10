import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scoreShipSignal } from '../src/score.js';

const healthy = {
  hasAssignee: true,
  statusCategory: 'indeterminate',
  priority: 'Medium',
  dueInDays: 10,
  openBlockers: 0,
  totalLinks: 2,
  daysSinceComment: 1,
  commenters90d: 3,
  goalsLinked: 1,
  assigneeOpenWork: 4,
  hasDescription: true,
  storyPoints: 5,
};

test('healthy issue scores 100 ship-ready', () => {
  const r = scoreShipSignal(healthy);
  assert.equal(r.score, 100);
  assert.equal(r.grade, 'Ship-ready');
  assert.deepEqual(r.nextActions, []);
});

test('unassigned, blocked, overdue issue is at risk or worse', () => {
  const r = scoreShipSignal({
    ...healthy,
    hasAssignee: false,
    openBlockers: 2,
    dueInDays: -3,
    daysSinceComment: 30,
    goalsLinked: 0,
    assigneeOpenWork: null,
  });
  assert.ok(r.score <= 45, `score ${r.score}`);
  assert.ok(r.nextActions.length >= 1 && r.nextActions.length <= 3);
});

test('unknown graph facts are excluded and reported, not rewarded', () => {
  const r = scoreShipSignal({ ...healthy, commenters90d: null, goalsLinked: null, assigneeOpenWork: null });
  assert.equal(r.score, 100);
  assert.ok(r.unknowns.some((u) => u.includes('commenters')));
  assert.ok(r.unknowns.some((u) => u.includes('goals')));
  assert.ok(r.unknowns.some((u) => u.includes('workload')));
});

test('overloaded assignee and large estimate deduct', () => {
  const r = scoreShipSignal({ ...healthy, assigneeOpenWork: 20, storyPoints: 21 });
  assert.equal(r.score, 100 - 15 - 8);
});
