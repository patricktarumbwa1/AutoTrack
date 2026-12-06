# US-02 Customer Login: exploration summary and plan

## Context

US-02: a customer submits credentials for an account a mechanic created; valid ones give an
authenticated customer session, invalid ones don't, and customers cannot create their own
accounts. PRD §8 endpoint: `POST /api/auth/customer/login` (public).

## What existed

- `Customer` model (from US-04): `email` (unique, lowercase, trimmed), `passwordHash`
  (`select: false`), `role` fixed to `'customer'`.
- Mechanic login (US-01): `authService.loginMechanic` → `authController.mechanicLogin` →
  `authRoutes` at `/api/auth`, with `requireStrings` validation, a no-enumeration 401, and
  `signAccessToken`.
- `requireAuth` / `requireRole` middleware; vehicle routes are mechanic only.
- `createCustomer` fixture with a bcrypt-hashed password.

Missing: `loginCustomer`, a controller handler, and the `/customer/login` route.

PRD §12 (how a customer account gets its password) does not block this story: it only logs in
existing accounts, and tests create them with fixtures.

## Decisions (confirmed with user)

- Backend only; the frontend customer login page is a follow-up.
- No GitHub issue: branch `feature/us02-customer-login`, `(US-02)` in commits.
- One red → green → (refactor) cycle per acceptance criterion.

## Acceptance criteria

1. Valid credentials → 200, JWT (`sub` = customer id, `role: 'customer'`), profile
   `{ id, name }`, never the password hash.
2. Wrong password and unknown email → the same 401 `Invalid email or password`, no token.
3. Missing/non-string fields and `{ $ne: null }` injection → 400, no token.
4. Roles stay separate: mechanic credentials fail on the customer login and vice versa (401); a
   customer token gets 403 from a mechanic-only endpoint.
5. No self-registration: anonymous POSTs to `/api/auth/customer/register` and `/api/customers`
   are rejected (4xx) and create no customer.

## Access rule

The endpoint is public but authenticates only accounts in the `customers` collection. The token
carries `role: 'customer'` and the customer's own id, and must not pass any mechanic-only guard.
Customers get no create or update path for accounts. Read-only scoping by customer id
(`/api/me/*`) belongs to US-06.

## Files

- `backend/src/services/authService.js`: `loginCustomer`; shared private `authenticate()`.
- `backend/src/controllers/authController.js`: `customerLogin`.
- `backend/src/routes/authRoutes.js`: `POST /customer/login`.
- `backend/tests/unit/authService.test.js`: `loginCustomer` block.
- `backend/tests/integration/customerLogin.test.js`: new.
