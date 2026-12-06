Before testing: Claude Code flagged that the description mentions 'estimates' but the PRD has no estimates feature, which could trigger the skill on out-of-scope requests. Fix in v2.



\# HW5 Run Notes



\## Before testing

\- Claude Code flagged that the skill description mentions "estimates", but the PRD has no estimates feature. This could make the skill trigger on out-of-scope requests. Fix in v2.

\- The PRD uses story IDs like "US-04", but v1 only expects a plain number. v2 should accept either format.

\- Some stories (US-03, US-05, US-06) depend on open questions in PRD section 12. v2 should check that section during Explore and stop to ask instead of guessing.



\## Run 1: /add-feature US-04 (Manage vehicles)

\- Worked well: explored first, ran baseline tests, wrote 5 acceptance criteria, included the customer-access rule, and stopped for plan approval.

\- Worked well: stopped and reported when an unrelated flaky test appeared, as the constraints say. A timeout fix went in its own commit.

\- Problem: paused to ask for a GitHub issue number. v1 says nothing about issues. v2 should say to skip it if none exists.

\- Problem: one test (duplicate plate race condition) was written after its code, which breaks strict TDD. v2 should say that if you find a new case mid-step, write the failing test first.

\- Problem: Claude had to run npm ci because dependencies weren't installed. v2 should include a setup check at the start of Explore.

\- Problem: I ran /export too early. v2 could end by reminding the user to export.

\- Result: 5/5 criteria done, all tests passing, about 12 commits on branch feature/us04-vehicles.





\## Run 2: /add-feature US-02 (Customer login)

\- Worked well: explored first, ran baseline tests (63/63), wrote 5 acceptance criteria, and stopped for plan approval.

\- Worked well: checked PRD section 12 open questions on its own and confirmed none blocked this story.

\- Problem: asked for a GitHub issue number again. This happens every run, so v2 should say to skip it if none exists.

\- Problem: the plan bundled all tests into one red commit and one green commit, even though v1 says to repeat per criterion. I had to correct it manually. v2 should make the per-criterion rule more prominent and require the plan to list the commits for each criterion.

\- Interesting: for criteria 4 and 5, the tests passed immediately because the behavior already existed. Claude didn't fake a red commit; it temporarily broke the code to prove the tests catch failures. v2 should describe this as the official way to handle already-passing tests.

\- Problem: the flaky in-memory MongoDB startup appeared again, even with the 30s timeout.

\- Result: 5/5 criteria done, 81/81 tests passing, 10 commits on branch feature/us02-customer-login.



\## Run 3 (v2 validation): /add-feature US-05 (Manage repairs)

\- Purpose: check that v2's new Explore steps work on a story blocked by an open question.

\- Setup check and baseline ran first: 81 backend and 1 frontend test passing.

\- Found that PRD section 12 leaves the repair statuses open and stopped to ask before writing any plan or code. It offered three status options plus a custom answer.

\- Did not ask for a GitHub issue number.

\- I cancelled at the question because the status list is a product decision to make with my partner. No code was written.

\- Result: v2's open-question check works as intended. v1 had no such step.

