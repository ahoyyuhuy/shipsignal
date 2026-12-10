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

Installation link: https://developer.atlassian.com/console/install/7d8e4661-f6d6-43aa-a9d1-8b1a597aa5c7?signature=AYABeO6a7NLihRXIeH9FpqyMY94AAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB2Mfyx1IA25ORSevkDjMJLQAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDHYmdpPJ8nvcB80csgIBEIA7oXkVh0HwnoOQUwzseeToTnvF8EQ074IOSBbtK4WtD1kqQu9TAlScUxybk8zEEvhaQHgFVwihiisqXqMAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgG6zc9g6WhVD8puLjgHP5WqAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMh7rL2YvOs09lAfpdAgEQgDvBix8PSDQnjbFwCQX2414oxDXwpynkLaZRWiXdq3tjDf2NVfBnmD3QcqvsPPQfhU4j2o2sJ98imwYv8QAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAQTPTp7dVkmcUl9lJQqFR6EAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAxeGZJgsn%2BjB%2FmvwKYCARCAO%2FwFdWwwyvwPo9xfGq8ElH4c4u7J4EogceV8vojH9bMAFwX9GsC0RPIPi%2FMLD5YKx4DlqqpQZ1GFVaxCAgAAAAAMAAAQAAAAAAAAAAAAAAAAADe20X2K7aBc3csP5ENnqsH%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADJWubkJVrgXarzxsQH4SX0LQCf8onfaPK%2B1op0DJ4PxI1lhdGCUG6Ku8s%2FRRqe5w7OEQ%2BeqiiQs7AvjpUrhF3tt1NQ%3D&product=jira
