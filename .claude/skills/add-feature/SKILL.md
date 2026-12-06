---
name: add-feature
description: Implement an AutoTrack user story end to end using Explore -> Plan -> TDD (red-green-refactor, one cycle per acceptance criterion) -> Commit. Use when asked to add, build, or implement a user story or feature from the AutoTrack PRD (for example US-04), including mechanic or customer features for logins, customers, vehicles, repairs, or repair status.
argument-hint: "<user story ID like US-04, a number, or a short description>"
---

# /add-feature (v2)

Implement the AutoTrack feature described in: $ARGUMENTS

## Input

- Accept a story ID ("US-04"), a plain number ("4"), or a short description. Match it to a user story in the PRD imported by CLAUDE.md.
- If $ARGUMENTS is empty or matches no story, list the PRD's user stories and ask which one to build. Then stop.
- Follow the tech stack, commands, and conventions in CLAUDE.md. Do not introduce new dependencies without asking.

## Phase 1: Explore (no code changes)

1. **Setup check.** Confirm dependencies are installed. If they aren't, install them from the existing lockfile only (for example `npm ci`) and say so.
2. **Baseline.** Run the full test suite and report the result before anything else. If it fails, stop and report.
3. **Open questions.** Read the PRD's open questions section. If an open question blocks this story, stop and ask. If one is related but not blocking, say why it doesn't block.
4. Restate the user story and write 2-5 testable acceptance criteria.
5. Use Glob, Grep, and Read to find the existing models, routes, middleware, and tests this feature touches. Summarize what exists and what's missing.

## Phase 2: Plan

1. **Commits per criterion.** For each acceptance criterion, list its test file(s) and its planned commits: one red commit, one green commit, and an optional refactor commit. Never plan a single red or green commit covering several criteria.
2. State the access rule: which role (mechanic or customer) can do this, and what a customer must NOT be able to see or change.
3. **Branch and references.** If the user gave a GitHub issue number, use it. Otherwise do not ask: use the branch `feature/usXX-<short-name>` and put `(US-XX)` at the end of each commit message.
4. List any assumptions and anything out of scope.
5. Present the plan and **wait for approval** before writing code.

## Phase 3: TDD loop (one full cycle per acceptance criterion, in order)

1. **Red:** Write a failing test for this criterion only. Run it and confirm it fails for the expected reason. Commit: `test(<area>): red - <criterion> (US-XX)`
2. **Green:** Write the minimum code to make it pass. Run the full suite. Commit: `feat(<area>): green - <criterion> (US-XX)`
3. **Refactor:** Clean up without changing behavior. Rerun the suite. Commit only if something changed: `refactor(<area>): <what changed> (US-XX)`

**New cases found mid-cycle:** If you discover a new case (for example a race condition), write its failing test and run it first. Never write the code first and the test afterward.

**Already-passing tests:** If a criterion's tests pass on the first run because the behavior already exists, do not fake a red commit. Instead:
1. Temporarily break the code the test guards and confirm the test fails.
2. Restore the code and confirm the test passes.
3. Commit as `test(<area>): <criterion> - guard test, verified by temporary break (US-XX)`.

## Phase 4: Verify and summarize

1. Run the full test suite and the linter one final time.
2. Write the plan file and session log in the locations and formats CLAUDE.md specifies, and commit them.
3. Report: each acceptance criterion and how it was built (red/green/refactor, or guard test), the commits made, any deviations from this process and why, and follow-ups.
4. End with: "Run `/export` now to save this session log."

## Constraints

- Never write implementation code before its failing test exists and has been run.
- Never modify or delete an existing test just to make it pass. Stop and explain instead.
- Every feature touching vehicle or repair data must include a test that a customer cannot access another customer's records.
- Customers are read-only. Any create/update/delete path must be tested to reject customer users.
- One logical change per commit. Don't bundle unrelated edits.
- If tests fail for a reason unrelated to this feature (for example flaky test infrastructure), stop and report it. Propose a fix as its own separate commit and wait for approval.
- Do not push. Leave pushing and merging to the user.