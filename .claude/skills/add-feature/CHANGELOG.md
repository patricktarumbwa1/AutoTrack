# /add-feature Changelog

## v2

Each change below comes from a real test run. Full logs are in docs/hw5/session-logs/ and observations are in docs/hw5/run-notes.md.

| Change | Why (evidence) |
|---|---|
| Removed "estimates" from the description | Before testing, Claude Code flagged that the PRD has no estimates feature, so the skill could trigger on out-of-scope requests. |
| Accepts story IDs like "US-04" as well as plain numbers | The PRD numbers stories US-01 to US-07, but v1 only mentioned plain numbers. |
| Setup check at the start of Explore (install from lockfile if needed) | Run 1 (US-04): Claude had to discover missing node_modules and run npm ci on its own. |
| Explicit check of the PRD's open questions during Explore | Several stories (US-03, US-05, US-06) depend on unresolved open questions. Run 2 did this on its own; v2 makes it required. |
| Default branch name and (US-XX) commit suffix instead of asking for an issue number | Runs 1 and 2 both paused to ask for a GitHub issue number, which doesn't exist for these stories. |
| Plan must list red/green/refactor commits for each criterion | Run 2 (US-02): the plan bundled all tests into one red commit and one green commit, despite v1 saying to repeat per criterion. I had to correct it manually. |
| Rule: new cases found mid-cycle get a failing test first | Run 1: the duplicate-plate race-condition test was written after its code. |
| Official procedure for already-passing tests (temporary break to verify) | Run 2: criteria 4 and 5 passed immediately. Claude invented this approach itself; v2 makes it the standard. |
| Unrelated failures: propose the fix as a separate commit and wait | Run 1: flaky in-memory MongoDB startup. Claude stopped correctly; v2 also says how to propose the fix. |
| Ends with a reminder to run /export; never pushes | Run 1: I exported before the run finished. Pushing stays with the user. |

## v1

Initial version: Explore -> Plan (wait for approval) -> TDD loop per criterion -> Verify, with constraints on test-first, no test tampering, customer access checks, and stopping on unrelated failures. Saved in versions/v1.md.