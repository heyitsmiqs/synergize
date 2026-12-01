# API route map

Base URL: `http://localhost:5000/api`

Phase 2 establishes the route groups, input schemas, validation responses, and controller entry points. Protected routes are intentionally closed until the session models and backend behavior are completed in later phases; the current scaffolds return `501 ENDPOINT_NOT_READY` rather than accepting unauthenticated access.

## Auth

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/auth/register` | Create an account and start email verification |
| POST | `/auth/verify-email` | Verify an email token |
| POST | `/auth/resend-verification` | Request another verification link |
| POST | `/auth/login` | Sign in with username or email |
| POST | `/auth/refresh` | Refresh the access token from the HTTP-only cookie |
| POST | `/auth/logout` | Revoke the current session |
| GET | `/auth/me` | Load the current account |
| POST | `/auth/forgot-password` | Request a password reset link |
| POST | `/auth/reset-password` | Set a new password with a reset token |

## Account and homes

| Method | Path | Purpose |
| --- | --- | --- |
| PATCH | `/users/me` | Update profile, theme, or onboarding state |
| PATCH | `/users/me/password` | Change password |
| POST | `/users/me/avatar` | Upload a profile image |
| DELETE | `/users/me` | Delete an account |
| GET, POST | `/homes` | List or create homes |
| GET, PATCH, DELETE | `/homes/:homeId` | Read, update, or delete a home |
| POST | `/homes/:homeId/invites` | Invite a household member |
| POST | `/invites/:inviteId/accept` | Accept a home invitation |

## Utility data

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/catalog/appliances` | Browse the shared appliance catalog |
| GET | `/providers?type=electricity\|water` | List utility providers |
| GET, POST | `/homes/:homeId/appliances` | List or add appliances |
| PATCH, DELETE | `/homes/:homeId/appliances/:applianceId` | Update or remove an appliance |
| GET, POST | `/homes/:homeId/water-activities` | List or add water activities |
| PATCH, DELETE | `/homes/:homeId/water-activities/:activityId` | Update or remove an activity |
| GET | `/homes/:homeId/electricity/summary` | Electricity estimate and rate summary |
| GET | `/homes/:homeId/water/summary` | Water estimate and rate summary |
| GET | `/homes/:homeId/electricity/recommendations` | Electricity recommendations |
| GET | `/homes/:homeId/water/recommendations` | Water recommendations |
| GET, PUT | `/homes/:homeId/rates` | List or save home rates |
| POST | `/homes/:homeId/rates/sync` | Sync available provider rates |
| GET, POST | `/homes/:homeId/bills` | List or add monthly bills |
| PATCH, DELETE | `/bills/:billId` | Update or remove a bill |
| GET | `/homes/:homeId/advisor/conversations` | List advisor conversations |
| POST | `/homes/:homeId/advisor/messages` | Send a question to the advisor |

Invalid request payloads return `400 VALIDATION_ERROR`; unknown API routes return `404 NOT_FOUND`. Controllers use one JSON error envelope so the frontend can display API errors consistently.
