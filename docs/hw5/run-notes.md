Before testing: Claude Code flagged that the description mentions 'estimates' but the PRD has no estimates feature, which could trigger the skill on out-of-scope requests. Fix in v2.



\# HW5 Run Notes



\## Before testing

\- Claude Code flagged that the skill description mentions "estimates", but the PRD has no estimates feature. This could make the skill trigger on out-of-scope requests. Fix in v2.

\- The PRD uses story IDs like "US-04", but v1 only expects a plain number. v2 should accept either format.

\- Some stories (US-03, US-05, US-06) depend on open questions in PRD section 12. v2 should check that section during Explore and stop to ask instead of guessing.



\## Run 1: /add-feature US-04 (Manage vehicles)

\-



\## Run 2: /add-feature US-02 (Customer login)

\-



\- Worked well: explored first, ran baseline tests, wrote 5 acceptance criteria, included the customer-access rule, and stopped for plan approval.

\- Worked well: stopped and reported when an unrelated flaky test appeared, as the constraints say. A timeout fix went in its own commit.

\- Problem: paused to ask for a GitHub issue number. v1 says nothing about issues. v2 should say to skip it if none exists.

\- Problem: one test (duplicate plate race condition) was written after its code, which breaks strict TDD. v2 should say that if you find a new case mid-step, write the failing test first.

\- Problem: Claude had to run npm ci because dependencies weren't installed. v2 should include a setup check at the start of Explore.

\- Problem: I ran /export too early. v2 could end by reminding the user to export.

\- Result: 5/5 criteria done, all tests passing, about 12 commits on branch feature/us04-vehicles.s

