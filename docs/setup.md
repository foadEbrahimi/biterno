# Local Development & Environment Setup

## Prerequisites
- Node.js 20+ (verified in container with Node v22.24.0).
- Note: `pnpm` binary is not preinstalled in this container runtime; all package scripts work via `npm run ...` (and `pnpm` where installed locally).

## Scripts
- `npm run dev` — Run development server on port 3000.
- `npm run build` — Production Next.js build.
- `npm run lint` — ESLint check.
- `npm run typecheck` — `tsc --noEmit` strict TypeScript validation.
- `npm test` — Run Vitest unit, integration, and component suites.
- `npm run test:e2e` — Run Playwright end-to-end tests.
