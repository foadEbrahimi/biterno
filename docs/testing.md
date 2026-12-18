# Testing Strategy

- **Unit Tests (`tests/unit/`)**:
  - `decimal.test.ts` — Verifies `decimal.js` precision, fee deductions, per-asset rounding, and invalid input guards.
  - `validators.test.ts` — Verifies shared Zod schemas for quotes, confirmations, auth, deposits, and withdrawals.
  - `i18n.test.ts` — Verifies RTL/LTR mapping, path swapping, and dictionary completeness.
- **Integration Tests (`tests/integration/api-services.test.ts`)**:
  - Exercises Route Handlers & domain services (`createQuote`, expiry rejection `410`, idempotency `confirmQuote`, deposit credit, over-balance withdrawal rejection `422`).
- **Component Tests (`tests/component/`)**:
  - `rates-table.test.tsx` & `exchange-converter.test.tsx` via React Testing Library.
- **E2E Tests (`tests/e2e/biterno.spec.ts`)**:
  - Playwright specs for bilingual switching, market navigation, instant exchange flow, login, and dashboard deposit.
