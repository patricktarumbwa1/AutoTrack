# 2026-12-06: US-04 Manage vehicles

## Goal

Implement US-04 (mechanics create and edit vehicles and link them to customers) on the backend,
using the `/add-feature` skill: Explore, Plan, TDD (red-green-refactor), Verify.

## Prompts used

- `/add-feature US-04`
- "There's no GitHub issue for US-04. Use the branch name feature/us04-vehicles and put "US-04" in
  commit messages instead of an issue number. The plan is approved, go ahead."
- "Yes, add the timeout fix as its own commit, then do the green step for criterion 5 and finish
  the run. Leave the Prettier/.gitattributes change for later."

## What changed

Branch `feature/us04-vehicles`. Plan: `docs/plans/us04-vehicles.md`.

- `POST /api/vehicles` and `PATCH /api/vehicles/:vehicleId`, mechanic only.
- New `Customer` model (minimal PRD §7 shape) and `Vehicle` model with a unique index on
  state + license plate. State and plate are trimmed and uppercased.
- `Customer.vehicles` stays in sync when a vehicle is created or relinked.
- Validation: non-empty strings, US state codes (50 + DC), owner must be an existing customer,
  unknown and `$`-prefixed keys rejected (`rejectUnknownKeys`, `optionalStrings` in
  `utils/validate.js`).
- Duplicate state + plate returns 409, both from a service check and from the unique index
  (duplicate-key error 11000) when two requests race.
- First auth middleware: `verifyAccessToken`, `requireAuth` (401), `requireRole` (403).
- Test fixtures: `createCustomer`, `createVehicle`, `tokenFor`.
- `backend/jest.config.js`: `testTimeout: 30000`.

## Acceptance criteria

| # | Criterion | Status |
| --- | --- | --- |
| 1 | Create a vehicle linked to a customer (201) | Done |
| 2 | Edit fields and relink owner (200, 404 for unknown id) | Done |
| 3 | Input validation (400) | Done |
| 4 | Unique state + plate, case-insensitive (409) | Done |
| 5 | 401 without a valid token; 403 for customers, including cross-customer relink | Done |

## Test results

- Backend: 63/63 passing (was 15). Five consecutive full runs green after the timeout fix.
- Frontend: 1/1 passing. `npm run lint`: clean.
- Coverage: `vehicleService.js` and `authService.js` 100%; `middleware/auth.js` 100%.

## Problems

- `node_modules` was missing; installed with `npm ci` (no new dependencies).
- Flaky suite: about 1 in 5 full runs, every suite's `beforeAll` (in-memory MongoDB startup)
  exceeded Jest's 5 s hook timeout. Pre-existing; fixed with `testTimeout: 30000` in its own
  commit after asking.
- Prettier reports every file on Windows because `core.autocrlf=true` checks out CRLF. Checked
  with `--end-of-line auto`; committed files are LF. A `.gitattributes` fix is deferred.
- The duplicate-key race test was written after its implementation (noted in its commit).
- Follow-ups: no `GET /api/vehicles/:id` exists for the edit screen (not in PRD §8); frontend
  vehicle screen not built; customer creation (US-03) still depends on PRD §12.
