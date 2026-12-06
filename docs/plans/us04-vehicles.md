# US-04 Manage Vehicles: exploration summary and plan

## Context

US-04: a mechanic creates and edits vehicles and links them to a customer. PRD §8 endpoints:
`POST /api/vehicles` and `PATCH /api/vehicles/:vehicleId` (mechanic only). No GitHub issue exists;
commits reference `US-04` and the branch is `feature/us04-vehicles`.

## Acceptance criteria

1. **Create.** A mechanic can `POST /api/vehicles` with make, model, color, state, license plate,
   and owner, and gets `201` with the saved vehicle.
2. **Edit and relink.** A mechanic can `PATCH /api/vehicles/:vehicleId` to change any of those
   fields, including the owner. The response is `200`, or `404` for an unknown vehicle.
3. **Valid input only.** Fields are non-empty strings, the state is a US state code, and the owner is
   an existing customer. Anything else, including unknown or `$`-prefixed keys, gets `400`.
4. **Unique state and plate.** A duplicate state and plate gets `409` on create and on edit,
   ignoring letter case.
5. **Access.** No token or an invalid token gets `401`. A customer token gets `403` on both
   endpoints and changes nothing, including an attempt to relink a vehicle to the customer's own
   account.

## What existed

Express app factory, central error handler, `AppError`, `requireStrings`, `signAccessToken`, the
`Mechanic` model, and test helpers (memory DB with `sanitizeFilter` on, `createMechanic` fixture).

## Missing (built here)

- `Customer` and `Vehicle` models
- `verifyAccessToken`, `requireAuth` and `requireRole` middleware (first protected endpoints)
- Vehicle routes, controller and service
- Test fixtures: `createCustomer`, `createVehicle`, `tokenFor`

## Access rule

Only mechanics create or edit vehicles. Customers cannot create, edit or relink any vehicle,
including their own. The customer read-only view (`GET /api/me/vehicles`) is not part of US-04.

## Decisions (confirmed with user)

- Backend only, as with US-01.
- Customer model uses the minimal PRD §7 shape. How a customer's password is first set (PRD §12)
  remains open; no customer-creation endpoint is built here.
- `Customer.vehicles` is kept in sync when a vehicle is created or relinked.
- No `GET /api/vehicles/:id` (not in PRD §8); the edit screen will need one. Follow-up.

## TDD

One red, green and optional refactor cycle per criterion, in the order 1 to 5. Commit format:
`test(vehicles): red - ... (US-04)`, `feat(vehicles): green - ... (US-04)`,
`refactor(vehicles): refactor - ... (US-04)`.
