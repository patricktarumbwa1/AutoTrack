\---

name: add-feature

description: Implement an AutoTrack user story end to end using Explore → Plan → TDD (red-green-refactor) → Commit. Use when asked to add, build, or implement a feature or user story for AutoTrack (vehicles, repairs, repair status, estimates, mechanic or customer views).

argument-hint: "<user story number or short description>"

\---



\# /add-feature (v1)



Implement the AutoTrack feature described in: $ARGUMENTS



If $ARGUMENTS is a number, it refers to a user story in the PRD imported by CLAUDE.md. If it's empty, ask which user story to build and stop.



Follow the tech stack, commands, and conventions in CLAUDE.md. Do not introduce new dependencies without asking.



\## Phase 1: Explore



1\. Restate the user story and write 2–5 testable acceptance criteria.

2\. Use Glob, Grep, and Read to find the existing models, routes, views, and tests this feature touches.

3\. Summarize what exists and what's missing. Do not edit any files in this phase.



\## Phase 2: Plan



1\. List the files to create or change and the tests to write, one test per acceptance criterion at minimum.

2\. State the access rule: which role (mechanic or customer) can do this, and what a customer must NOT be able to see or change.

3\. Present the plan and \*\*wait for approval\*\* before writing code.



\## Phase 3: TDD loop (repeat for each acceptance criterion)



1\. \*\*Red:\*\* Write a failing test for the criterion. Run the test suite and confirm it fails for the expected reason. Commit: `test(<area>): add failing test for <criterion>`

2\. \*\*Green:\*\* Write the minimum code to make it pass. Run the full suite and confirm everything passes. Commit: `feat(<area>): <criterion>`

3\. \*\*Refactor:\*\* Clean up duplication or naming without changing behavior. Rerun the suite. Commit only if something changed: `refactor(<area>): <what changed>`



\## Phase 4: Verify and summarize



1\. Run the full test suite one final time.

2\. Report: the acceptance criteria and their status, the commits made, and anything left undone or worth a follow-up.



\## Constraints



\- Never write implementation code before its failing test exists and has been run.

\- Never modify or delete an existing test just to make it pass. Stop and explain instead.

\- Every feature touching vehicle or repair data must include a test that a customer cannot access another customer's records.

\- Customers are read-only. Any create/update/delete path must be tested to reject customer users.

\- One logical change per commit. Don't bundle unrelated edits.

\- If tests fail for a reason unrelated to this feature, stop and report it rather than fixing it silently.

