# 2026-12-06: US-02 Customer login

## Goal

Implement US-02 (customer login for mechanic-created accounts, no self-registration) on the
backend, using the `/add-feature` skill: Explore, Plan, TDD (red-green-refactor), Verify.

## Prompts used

- `/add-feature US-02`
- "There's no GitHub issue for US-02, so use feature/us02-customer-login and (US-02) in commits.
  The plan is approved with one change: follow the skill and do a separate red, green, and
  refactor (if needed) cycle for each acceptance criterion, instead of one red commit and one
  green commit for everything. Backend only is fine."

## What changed

Branch `feature/us02-customer-login`. Plan: `docs/plans/us02-customer-login.md`.

- `POST /api/auth/customer/login` returns `{ token, customer: { id, name } }`.
- `authService`: `loginCustomer`, plus a private `authenticate(Model, credentials)` helper now
  shared with `loginMechanic` (lookup, bcrypt compare, shared 401, token signing).
- `authController.customerLogin` validates input with `requireStrings`.
- New `tests/integration/customerLogin.test.js`; `loginCustomer` block in
  `tests/unit/authService.test.js`.

## Acceptance criteria

| # | Criterion | Status |
| --- | --- | --- |
| 1 | Valid credentials → token (customer id, role) and profile, no hash | Done (red → green) |
| 2 | Wrong password / unknown email → same 401 | Done (red → green → refactor) |
| 3 | Malformed input and operator injection → 400 | Done (red → green) |
| 4 | Role separation between logins; customer token gets 403 on mechanic endpoint | Done (guard tests) |
| 5 | No self-registration route; no customer created | Done (guard tests) |

AC1's green was deliberately minimal (no password check or validation) so AC2 and AC3 each had a
real red. AC4 and AC5 tests passed on first run because the behavior already existed; each was
confirmed to fail under a temporary targeted mutation (searching the wrong collection, loosening
`requireRole`, adding a public register route) before committing, and the source was restored.

## Test results

- Backend: 81/81 passing (was 63). `authService.js` coverage 100%.
- `npm run lint`: clean. `prettier --check --end-of-line auto backend`: clean.

## Problems

- One full run during AC2 green showed 5 failures in 2 suites; the output was not saved, and
  five immediate reruns plus every later run passed. Likely the known in-memory MongoDB startup
  flake (see the US-04 log), even with `testTimeout: 30000`. Later runs were saved to the
  scratchpad to catch a recurrence; none occurred.
- Prettier still reports every file on Windows (`core.autocrlf=true`); `.gitattributes` fix is
  still deferred.
- The AC1 red commit fails the whole `authService.test.js` file at import time (missing ESM
  export), so the mechanic unit tests could not run at that one commit.
- Follow-ups: frontend customer login page; customer account creation (US-03) still depends on
  PRD §12.
