# ShipSignal — Codegeist 2026

**Category:** Apps for Software Teams · **Bonus:** Best apps with Teamwork Graph integration

ShipSignal is an Atlassian Forge app that adds a panel to every Jira work item
answering one question with context, not vibes: **can this actually ship?**

It combines Jira REST facts (assignee, status, priority, due date, "blocked by"
links, description, estimate, last comment) with Teamwork Graph curated queries
(commenters in the last 90 days, linked Atlassian goals, and the assignee's open
workload across the graph) into a 0–100 ship-readiness score with:

- a grade (Ship-ready / On track / At risk / Blocked-stale),
- the exact signal behind every point deducted,
- up to three concrete next actions,
- an honest "incomplete context" notice listing anything that could not be read.
  Unknown facts are excluded from the score, never silently treated as good.

All reads run **as the viewing user**, so Teamwork Graph permission filtering
applies: ShipSignal only ever shows what that user can already see.

## How it meets the Codegeist requirement

- Built on **Forge**: `jira:issuePanel` UI Kit module (`render: native`),
  a Forge resolver function, `manifest.yml` with least-privilege scopes.
- Integrates **Jira** (REST API via `@forge/api`) and **Teamwork Graph**
  (curated GraphQL queries via `requestTeamworkGraph`, per-object
  `read:graph:*` scopes, operation names, 25-row paging, retry on transient
  errors, HTTP-200 error handling).

## Run the tests (no Atlassian account needed)

```bash
node --test test/score.test.mjs
```

The scoring engine (`src/score.js`) is pure and fully unit-tested.

## Deploy & install (needs the app owner's Atlassian account)

Prerequisites: Node ≥ 22.23.4, Forge CLI (`npm install -g @forge/cli`),
an Atlassian site you administer. Installing an app with Teamwork Graph scopes
requires an organization admin.

```bash
forge login
forge create --template jira-issue-panel-ui-kit   # registers the app, writes app.id
# copy the generated app.id into manifest.yml (replace the REPLACE-WITH placeholder),
# keep the rest of this repo's files, then:
npm install
forge lint
forge deploy -e production
forge install --demo-site        # or: forge install -e production -s <your-site>.atlassian.net -p jira
```

Then open any Jira work item and open the **ShipSignal** panel.

## Judge installation link

After `forge deploy -e production`, open the app in the Atlassian developer
console → Distribution → Edit distribution controls → choose **Sharing**
(not "Sharing within organization"), pick Jira, save, and copy the
installation link into the Devpost submission. Judges install from that link
on their own site; an org admin must approve the Teamwork Graph scopes.

## Honest limitations

- Story points are read from `customfield_10016` (the common Jira Cloud field);
  sites using a different estimate field show "estimate unknown".
- Teamwork Graph is in Preview; if a curated query fails, ShipSignal degrades
  to Jira-only facts and labels the missing context instead of guessing.
- The score is a transparent heuristic, not a prediction model. Every deduction
  is shown so teams can disagree with it.
