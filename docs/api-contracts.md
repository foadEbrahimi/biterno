# API v1 Contracts

All endpoints live under `/api/v1/` and return `ApiResponse<T>`:
```json
{ "success": true, "data": { ... } }
```
or on validation/domain error:
```json
{ "success": false, "error": { "code": "ERROR_CODE", "message": "..." } }
```

## Endpoints
- `GET /api/v1/health` — Service health & demo mode indicator.
- `GET /api/v1/markets?category=&q=` — Filterable demo market list.
- `GET /api/v1/markets/[code]` — Single asset metadata & 24H/7D/1M chart series.
- `POST /api/v1/exchange/quote` — Server-side `decimal.js` instant quote with 60s expiry.
- `POST /api/v1/exchange/confirm` — Idempotent confirmation (`quoteId`, `idempotencyKey`) rejecting expired or already-executed quotes.
- `GET /api/v1/wallet`, `POST /api/v1/wallet/deposit`, `POST /api/v1/wallet/withdraw` — Demo wallet valuation, simulated deposit credits, and balance-validated withdrawal requests (`pending_review`).
- `GET /api/v1/transactions` — Demo ledger entries.
- `POST /api/v1/auth/{login,register,logout}`, `GET /api/v1/auth/session` — Demo account session endpoints.
- `GET /api/v1/dashboard` — Unified snapshot for user balance, recent transactions, markets, sessions, KYC, trading bots, participation pools/enrollments, referral records, and preferences.
- `GET/PATCH /api/v1/profile` — User profile details, avatar upload trigger, and password/2FA management.
- `GET/POST /api/v1/kyc` — Fetch current KYC status and submit identity data and simulated document attachments.
- `GET/DELETE /api/v1/sessions` — List active sessions and revoke specific sessions or all other devices.
- `GET /api/v1/login-history` — Paginated and filterable login audit trail.
- `GET/POST /api/v1/notifications/preferences` — Category-level matrix preferences for in-app, email, and SMS.
- `GET/POST /api/v1/settings/preferences` — User locale, calendar system, visual theme, and base currency configuration.
- `GET/POST/PATCH /api/v1/bots` — List trading bots, create demo bot allocations with wallet balance validation (`422 INSUFFICIENT_BALANCE`), and pause/resume/terminate bot status.
- `GET/POST /api/v1/pools` — List participation pools & user participations, and record new demo participations with pool-capacity (`422 POOL_FULL`) and balance (`422 INSUFFICIENT_BALANCE`) validation.
- `GET/PATCH /api/v1/notifications` — List notifications and mark either a single notification (`{ id }`) or all notifications as read.
- `GET/POST/PATCH /api/v1/support` — List support tickets, create a ticket with optional `relatedTxRef` and `attachmentName`, and append user replies (`action: 'reply'`) or close a ticket (`action: 'close'`), rejecting replies to closed tickets (`409 TICKET_CLOSED`).
