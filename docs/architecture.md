# Biterno Architecture Overview

Biterno is structured as a modular monolith inside a single Next.js 15 App Router codebase:

- `app/[locale]/` — Bilingual route segments (`fa` RTL and `en` LTR) rendered via Server Components and Client Feature Islands.
- `app/api/v1/` — Thin HTTP Route Handlers validating payloads with shared Zod schemas (`lib/validators/schemas.ts`) and returning typed `ApiResponse<T>` envelopes.
- `server/services/` — Domain services (`MarketService`, `ExchangeService`, `WalletService`, `AccountService`) enforcing server-side `decimal.js` math, quote TTLs, and idempotency keys.
- `server/repositories/` — Clean interfaces (`MarketRepository`, `WalletRepository`, `ExchangeRepository`, `AccountRepository`) with deterministic mock implementations ready to swap for a persistent database.
- `features/` — Domain-aligned UI views (`home`, `markets`, `exchange`, `auth`, `dashboard`, `download`, `brand`).
- `components/` — Reusable UI primitives (`components/ui/`) and layout chrome (`components/layout/`).
- `messages/` — Separated `fa/` and `en/` translation dictionaries typed against a unified `Dictionary` contract.
