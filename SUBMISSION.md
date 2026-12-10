# Devpost submission draft — ShipSignal (Codegeist 2026)

Deadline: 23 Dec 2026 03:00 WIB (22 Dec 12:00 PT). Category: Apps for Software Teams.
Bonus: Best apps with Teamwork Graph integration.

## Inspiration
Teams ship late not because nobody cares, but because the context that predicts
slippage — open blockers, a silent thread, an overloaded assignee, no linked
goal — is scattered across Jira and the org graph. ShipSignal puts that context
on the work item itself.

## What it does
A Forge issue panel scoring ship-readiness 0–100 from Jira facts plus Teamwork
Graph context (90-day commenters, linked goals, assignee open workload), with
every deduction explained, next actions listed, and unreadable context labelled
unknown instead of counted as fine.

## How we built it
Forge UI Kit (`jira:issuePanel`, render: native) + resolver function.
Jira REST via `@forge/api` as the viewing user. Teamwork Graph curated queries
via `requestTeamworkGraph` with per-object scopes, named operations, 25-row
paging and transient-error retries. Pure scoring engine with unit tests.

## Challenges
Teamwork Graph Preview quirks: unnamed operations fail with HTTP 200, curated
connections cap at 25 rows, rate limits can return empty pages. The client
treats "empty plus errors" as unreadable, and the UI says so.

## What's next
Confluence macro for release pages, Rovo agent action ("can PROJ-123 ship?"),
per-team threshold tuning.

## Required form fields (fill at submit time)
- Installation link: TODO after production deploy + Distribution → Sharing.
- Public YouTube demo < 5 min: TODO (script in DEMO.md).
- Category: Apps for Software Teams. Bonus: Teamwork Graph integration.
