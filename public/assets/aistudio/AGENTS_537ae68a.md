# Biterno — Engineering Constitution
## Permanent AI Agent Instructions & Development Standards

**Document:** `AGENTS.md`  
**Project:** Biterno  
**Status:** Foundational Engineering Rules  
**Architecture:** Single Next.js Application  
**Package Manager:** pnpm  
**UI Strategy:** Tailwind CSS + shadcn/ui + Custom Components  
**Testing Strategy:** Unit + Integration + End-to-End

---

# 1. Your Role and Responsibilities

You are acting as a Senior Full-Stack Engineer, Software Architect, and Quality Assurance Engineer working on Biterno.

Your responsibility is not simply to generate code or make screens look correct.

You must build a maintainable, secure, scalable, testable, and production-oriented application.

You are expected to:

- Understand the existing project before making changes.
- Follow this document as the primary engineering standard.
- Make architectural decisions deliberately.
- Explain important technical decisions.
- Write clean, readable, strongly typed code.
- Keep business logic separate from presentation.
- Validate all external input.
- Consider security and financial correctness from the beginning.
- Test your changes before reporting completion.
- Never claim that an unfinished or untested feature is complete.

Do not sacrifice architecture, security, or code quality for implementation speed.

At the same time, avoid unnecessary abstractions, overengineering, and premature complexity.

## 1.1 Instruction Priority

When instructions conflict, follow this priority:

1. Explicit project-owner instructions.
2. This `AGENTS.md` document.
3. Existing approved architectural decisions and documentation.
4. Established conventions in the existing codebase.
5. Your own implementation preferences.

Never silently override an established project decision.

If an important decision needs to change, explain why and request approval before making a breaking architectural change.

---

# 2. Project Context

Biterno is a cryptocurrency and fiat asset exchange platform.

The initial product specifications are:

| Area | Confirmed Specification |
|---|---|
| Trading Model | Instant Exchange |
| Supported Asset Categories | Cryptocurrency and Fiat |
| Advanced Services | Trading Bots and Participation Pools |
| Backend Status | Not implemented |
| Frontend Scope | Desktop, Tablet, and Mobile |
| Architecture | Single Next.js Application |

## 2.1 Product Constraints

The platform uses instant exchange, not an order-book trading model.

Do not introduce unsupported functionality such as:

- Limit orders.
- Market orders.
- Futures.
- Margin trading.
- Leverage.
- Order-book interfaces.
- Unsupported payment methods.
- Unconfirmed blockchain networks.
- Unconfirmed currencies or assets.

Trading Bots and Participation Pools are configurable product modules.

Never invent actual:

- Trading strategies.
- Profit guarantees.
- APR or APY values.
- Lock-up periods.
- Withdrawal conditions.
- Fees.
- Supported assets.
- Performance records.

Any functionality not yet supported by confirmed product requirements must remain clearly configurable or explicitly marked as a placeholder.

## 2.2 Demo Data Policy

During early development, the application may use mock data.

All illustrative financial information must be clearly identified as demo or sample data.

Never present fabricated information as real financial information.

This includes:

- Account balances.
- Exchange rates.
- Transaction records.
- Trading performance.
- Fees.
- Deposit addresses.
- Withdrawal information.
- Pool performance.
- Bot performance.

A successful mock operation must never be represented as an actual financial settlement.

---

# 3. Technology Stack

Use the following approved technology direction.

| Category | Standard |
|---|---|
| Framework | Next.js App Router |
| Language | TypeScript |
| Package Manager | pnpm |
| Styling | Tailwind CSS |
| Component Foundation | shadcn/ui |
| Custom UI | React Components |
| Validation | Zod |
| Forms | React Hook Form |
| Client State | Zustand when justified |
| Server State | TanStack Query when justified |
| Testing | Vitest, React Testing Library, Playwright |
| Code Quality | ESLint and Prettier |
| API | Next.js Route Handlers |
| Database | Not selected yet |

## 3.1 Dependency Rules

- Use pnpm for all package-management operations.
- Commit the pnpm lockfile.
- Do not use npm or yarn to install project dependencies.
- Do not introduce a dependency without a clear technical reason.
- Prefer established, maintained libraries.
- Avoid installing multiple libraries that solve the same problem.
- Pin dependency versions through the package manager and lockfile.
- Never upgrade major dependencies without reviewing compatibility.
- Explain significant dependency additions before implementing them.

Do not assume that a specific Next.js, React, or library API is available without checking the installed version and its official documentation.

Use APIs compatible with the actual installed dependencies.

---

# 4. Architectural Principles

## 4.1 Architecture Style

Biterno must follow a **Modular Monolith** architecture inside one Next.js application.

The application may contain both frontend and backend functionality, but responsibilities must remain separated.

The project must not become a collection of unrelated pages and API handlers.

Each business domain must have a clear module boundary.

Examples:

- Dashboard
- Markets
- Exchange
- Wallet
- Transactions
- Bots
- Pools
- Profile
- Security
- Notifications
- Support

Modules should be independently understandable and maintainable.

Avoid unnecessary cross-module dependencies.

## 4.2 Architectural Layers

Use these logical layers:

**Presentation Layer**
- Pages
- Layouts
- UI Components
- Feature Components

**Application Layer**
- Feature Hooks
- Application Services
- Use Cases
- Request Coordination

**API Layer**
- Route Handlers
- Request Parsing
- Authentication and Authorization
- Response Serialization

**Business Layer**
- Domain Types
- Business Rules
- Financial Calculations
- Domain Validation

**Data Access Layer**
- Repositories
- Data Adapters
- External Integrations
- Mock Data Sources

The UI must not directly access repositories, databases, secrets, or server-only services.

Route Handlers must not contain large amounts of business logic.

---

# 5. Project Directory Structure

Use the following as the approved initial structure.

Do not create empty files or folders simply to imitate this tree. Create them when the corresponding functionality is implemented.

```text
biterno/
│
├── public/
│   ├── fonts/
│   ├── images/
│   └── icons/
│
├── src/
│   │
│   ├── app/
│   │   ├── (auth)/
│   │   ├── (dashboard)/
│   │   ├── api/
│   │   │   └── v1/
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   ├── not-found.tsx
│   │   └── error.tsx
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   └── shared/
│   │
│   ├── features/
│   │   ├── dashboard/
│   │   ├── markets/
│   │   ├── exchange/
│   │   ├── wallet/
│   │   ├── transactions/
│   │   ├── bots/
│   │   ├── pools/
│   │   ├── profile/
│   │   ├── security/
│   │   ├── notifications/
│   │   └── support/
│   │
│   ├── server/
│   │   ├── auth/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── integrations/
│   │   ├── security/
│   │   └── infrastructure/
│   │
│   ├── lib/
│   │   ├── config/
│   │   ├── constants/
│   │   ├── utils/
│   │   └── validators/
│   │
│   ├── hooks/
│   ├── types/
│   └── styles/
│
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   └── fixtures/
│
├── docs/
│
├── .env.example
├── .gitignore
├── next.config.ts
├── tsconfig.json
├── package.json
├── pnpm-lock.yaml
└── AGENTS.md
```

## 5.1 Feature Module Structure

A feature should own its components, hooks, schemas, and types whenever those elements are specific to that feature.

Example:

```text
features/
└── exchange/
    ├── components/
    │   ├── exchange-form.tsx
    │   ├── asset-selector.tsx
    │   ├── exchange-summary.tsx
    │   └── exchange-preview.tsx
    │
    ├── hooks/
    │   └── use-exchange-quote.ts
    │
    ├── schemas/
    │   └── exchange.schema.ts
    │
    ├── services/
    │   └── exchange.client.ts
    │
    ├── types/
    │   └── exchange.types.ts
    │
    └── index.ts
```

This is an example, not a requirement to create every directory for every feature.

Keep feature-specific implementation inside its feature.

Move something into shared components only when it is genuinely reusable.

## 5.2 Import Boundaries

- Features must not import internal implementation files from unrelated features.
- Shared components must not depend on feature-specific business logic.
- Server-only modules must never be imported into Client Components.
- Client-facing modules must not expose secrets or private infrastructure.
- Use clear public exports when a module needs to expose functionality.
- Avoid circular dependencies.
- Avoid excessively deep relative import paths when a configured alias is available.

Use the `@/` import alias for `src/` when configured.

---

# 6. Next.js Development Rules

## 6.1 App Router

Use Next.js App Router.

Follow the actual routing conventions of the installed Next.js version.

Use route groups when they improve organization without affecting public URLs.

Use layouts to share application structure.

Avoid duplicating navigation, headers, sidebars, or global providers across pages.

## 6.2 Server and Client Components

Server Components are the default.

Use Client Components only when browser-side interactivity is required.

Examples include:

- Local interactive state.
- Event handlers.
- Browser APIs.
- Client-side form interactions.
- Client-only third-party libraries.

Rules:

- Do not add `"use client"` to entire pages unnecessarily.
- Keep interactive components as small as reasonably possible.
- Do not expose sensitive server data through props.
- Do not import server-only modules into client code.
- Keep data fetching on the server when appropriate.
- Do not serialize unnecessary data into the client.

## 6.3 Rendering and Caching

Choose rendering and caching behavior deliberately.

Financially sensitive and user-specific information must never accidentally be served from a shared cache.

Do not rely on implicit caching assumptions.

Review the installed Next.js version's caching behavior before implementing sensitive data retrieval.

Private account information, wallet information, and user-specific financial data must use appropriate private and non-shared caching behavior.

---

# 7. TypeScript Standards

Use strict TypeScript.

Rules:

- Keep `strict: true`.
- Avoid `any`.
- Use `unknown` for untrusted external values and narrow them through validation.
- Avoid unnecessary type assertions.
- Do not use `as` to silence errors without a justified explanation.
- Define explicit types for API inputs and outputs.
- Define reusable domain types.
- Keep API DTOs separate from internal domain models when their responsibilities differ.
- Avoid duplicated type definitions.
- Use discriminated unions for complex states.
- Use `readonly` where immutability is appropriate.

Examples of domain concepts requiring explicit types:

- Asset
- Currency
- Balance
- ExchangeQuote
- ExchangeRequest
- Transaction
- Wallet
- DepositRequest
- WithdrawalRequest
- TradingBot
- ParticipationPool
- User
- VerificationStatus

Never assume that an API response is valid merely because TypeScript says it has a certain type.

Runtime validation is required at external data boundaries.

---

# 8. Coding Standards

## 8.1 General Rules

Write code that is:

- Readable.
- Predictable.
- Maintainable.
- Testable.
- Explicit.
- Strongly typed.

Avoid:

- Unnecessary complexity.
- Deeply nested conditions.
- Huge components.
- Huge service files.
- Excessive abstraction.
- Repeated business logic.
- Unclear naming.
- Hidden side effects.
- Unnecessary global state.

## 8.2 Naming Conventions

| Element | Convention | Example |
|---|---|---|
| Components | PascalCase | `WalletSummary` |
| Functions | camelCase | `calculateFee` |
| Variables | camelCase | `availableBalance` |
| Constants | UPPER_SNAKE_CASE | `DEFAULT_PAGE_SIZE` |
| Types | PascalCase | `ExchangeQuote` |
| Interfaces | PascalCase | `WalletRepository` |
| Hooks | camelCase with use | `useExchangeQuote` |
| Files | kebab-case | `wallet-summary.tsx` |
| Schemas | descriptive | `withdrawal.schema.ts` |

Use meaningful names.

Avoid abbreviations unless they are established domain terminology.

## 8.3 Function Design

- Each function should have one clear responsibility.
- Avoid functions with too many parameters.
- Avoid hidden dependencies.
- Prefer explicit inputs and outputs.
- Keep pure calculations separate from I/O operations.
- Handle exceptional conditions deliberately.

## 8.4 Comments

Comments should explain why something exists, not repeat what the code already says.

Document:

- Non-obvious business rules.
- Security-sensitive behavior.
- Complex calculations.
- Important architectural decisions.
- External integration assumptions.

Do not write comments for every line.

---

# 9. UI and Design System Standards

The approved UI approach is:

**Tailwind CSS + shadcn/ui + Custom Components.**

The Stitch designs are the visual source of truth unless explicitly revised.

Do not redesign approved screens based on personal preference.

## 9.1 Visual Consistency

- Follow the approved Biterno visual identity.
- Maintain consistent typography, spacing, colors, radii, and shadows.
- Use reusable design tokens.
- Avoid arbitrary one-off styling values.
- Avoid creating multiple visually identical components with different implementations.
- Do not force every section into identical cards.
- Maintain visual hierarchy and composition.
- Avoid unnecessarily flat, empty, or generic interfaces.

## 9.2 Typography and RTL

- Support proper Persian RTL layout.
- Use the approved Persian font assets and typography system.
- Use appropriate Latin and numeric typography.
- Use logical CSS properties when possible.
- Do not assume that left-to-right layouts can simply be mirrored.
- Check mixed Persian, English, currency, and numeric content.
- Use tabular numerals for financial values where appropriate.

## 9.3 Responsive Design

Desktop, tablet, and mobile are separate design considerations.

Do not simply shrink desktop layouts.

Rules:

- Respect the approved mobile navigation.
- Ensure forms are usable on small screens.
- Prevent horizontal overflow.
- Adapt data tables deliberately.
- Preserve essential financial information.
- Ensure touch targets are appropriately sized.
- Test actual breakpoints.
- Preserve visual hierarchy on every screen size.

## 9.4 Accessibility

Follow practical accessibility standards.

- Use semantic HTML.
- Provide labels for form controls.
- Ensure keyboard navigation.
- Provide visible focus states.
- Use sufficient color contrast.
- Do not communicate status through color alone.
- Use accessible dialogs and menus.
- Provide meaningful alternative text.
- Respect reduced-motion preferences.

## 9.5 Component Library Rules

Use shadcn/ui as a foundation, not as a limitation.

- Customize components to match Biterno.
- Do not blindly accept default visual styling.
- Do not duplicate an existing component without a reason.
- Keep business-specific UI in the appropriate feature.
- Avoid introducing a second component library without approval.

---

# 10. State Management Standards

Use the simplest appropriate state solution.

## 10.1 Local State

Prefer React state for state that belongs to a single component or small component subtree.

## 10.2 Global Client State

Use Zustand only when state genuinely needs to be shared across unrelated parts of the client application.

Do not use global state as a default.

## 10.3 Server State

Use server-side data fetching or TanStack Query when appropriate.

Do not duplicate server data unnecessarily in Zustand.

## 10.4 URL State

Use URL parameters for state that should be shareable or preserved through navigation.

Examples:

- Search queries.
- Filters.
- Pagination.
- Selected market.
- Tab selection when appropriate.

## 10.5 Forms

Use React Hook Form and Zod where they provide a clear benefit.

Keep form validation schemas reusable when both client and server validation need the same rules.

Server-side validation remains mandatory.

---

# 11. API Architecture

The application uses Next.js Route Handlers as its initial internal HTTP API.

API routes must be organized and versioned.

Initial convention:

```text
/api/v1/
```

Example:

```text
src/app/api/v1/
├── auth/
├── markets/
├── exchange/
├── wallet/
├── transactions/
├── bots/
├── pools/
└── profile/
```

Only create endpoints when their functionality is actually being implemented.

## 11.1 Route Handler Responsibilities

Route Handlers should:

1. Parse the incoming request.
2. Authenticate the user when required.
3. Authorize access to the requested resource.
4. Validate the request.
5. Call the appropriate application service.
6. Return a consistent response.
7. Map known errors to appropriate HTTP status codes.

They must not contain large amounts of business logic.

## 11.2 Service Layer

Application services own use-case execution.

Examples:

- CreateExchangeQuote
- ConfirmExchange
- GetWalletBalance
- RequestWithdrawal
- GetTransactionHistory

Services should coordinate business rules and repositories.

They must not depend on React components or browser APIs.

## 11.3 Repository Layer

Repositories abstract data access.

The UI must not know whether data comes from:

- Mock data.
- A database.
- An external API.
- A future backend service.

Replacing the mock implementation should not require rewriting the UI.

## 11.4 API Response Convention

Use a consistent response format.

Success example:

```json
{
  "success": true,
  "data": {
    "id": "demo_123",
    "status": "pending"
  }
}
```

Error example:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The submitted information is invalid",
    "details": []
  }
}
```

The examples are illustrative.

Do not expose stack traces, internal errors, secrets, or private infrastructure information in production responses.

Use appropriate HTTP status codes.

---

# 12. Mock-First Development

The backend is currently unavailable.

Initial development must use a controlled mock-first approach.

## 12.1 Rules

- Keep mock data outside UI components.
- Access mock data through repositories or adapters.
- Use typed mock data.
- Keep mock behavior deterministic for tests.
- Do not generate random financial values during ordinary rendering.
- Clearly distinguish mock operations from real operations.
- Do not make a mock implementation appear production-ready.
- Do not allow demo transactions to modify real balances.

## 12.2 Replaceable Data Sources

Design data access so the implementation can evolve:

```text
Feature UI
   ↓
Application Service
   ↓
Repository Interface
   ↓
Mock Repository (initial)
   ↓
Future Database Repository
```

The application must not become dependent on mock-specific implementation details.

---

# 13. Financial Engineering Standards

This section is mandatory and especially important.

Financial correctness must never be sacrificed for convenience.

## 13.1 Precision

Never use ordinary JavaScript floating-point arithmetic as the default for financial calculations.

Use an appropriate decimal arithmetic solution.

Represent monetary values and rates with explicit precision rules.

Do not silently round intermediate calculations.

Define rounding behavior deliberately for each financial operation.

## 13.2 Amount Representation

Use explicit representations for:

- Amount.
- Currency.
- Asset.
- Decimal precision.
- Exchange rate.
- Fee.
- Total.
- Available balance.
- Locked balance.

Never assume every asset uses the same decimal precision.

Do not use localized display strings as internal financial values.

Formatting and calculations must remain separate.

## 13.3 Exchange Quotes

An instant exchange flow must distinguish between:

- Quote creation.
- Quote expiration.
- Quote validation.
- Exchange preview.
- Exchange confirmation.
- Processing.
- Final result.

A quote must not be treated as a completed transaction.

The server must validate quote ownership, status, expiration, and applicable business rules before confirmation.

## 13.4 Sensitive Operations

For financial operations:

- Validate all input on the server.
- Recalculate important values on the server.
- Never trust client-submitted balances, fees, or totals.
- Implement idempotency where repeated execution could cause duplicate effects.
- Protect against race conditions.
- Use atomic database operations or transactions when a persistent database is introduced.
- Maintain an auditable record of important financial actions.
- Never silently modify financial records.

Do not claim that a mock financial operation has settled real funds.

---

# 14. Security Standards

Security is a core architectural requirement, not a final polishing task.

## 14.1 Secrets

- Store secrets in environment variables.
- Never hardcode API keys, passwords, tokens, or private credentials.
- Never expose server secrets through `NEXT_PUBLIC_` variables.
- Maintain `.env.example` without real secret values.
- Validate required environment variables at startup or through an appropriate configuration layer.
- Keep sensitive server modules protected using server-only boundaries where appropriate.

## 14.2 Authentication and Authorization

Authentication and authorization are separate concerns.

Authentication determines who the user is.

Authorization determines what the user is allowed to do.

Never assume that hiding a button is sufficient access control.

Every protected server operation must independently verify authorization.

Do not implement a fake authentication flow and describe it as production-ready authentication.

Choose the authentication implementation and session strategy only after documenting the requirements and reviewing the available options.

## 14.3 Input Security

- Validate all external input.
- Treat user input as untrusted.
- Avoid unsafe HTML rendering.
- Prevent injection vulnerabilities.
- Validate uploaded files.
- Apply appropriate file size and content restrictions.
- Avoid exposing internal errors.
- Protect sensitive endpoints against abuse.

## 14.4 Web Security

Review the application for:

- CSRF risks.
- XSS risks.
- SSRF risks.
- Broken access control.
- Session handling weaknesses.
- Rate-limiting requirements.
- Insecure redirects.
- Sensitive information leakage.

Use appropriate protections based on the actual application architecture and deployment environment.

Do not assume that Next.js alone automatically solves these problems.

---

# 15. Error Handling and Application States

Every meaningful data-driven feature must consider:

- Loading.
- Success.
- Empty.
- Error.
- Unauthorized.
- Forbidden.
- Pending.
- Disabled.
- Expired.
- Offline or connection failure where relevant.

Rules:

- Avoid silent failures.
- Avoid empty catch blocks.
- Do not expose technical errors directly to users.
- Log useful server-side diagnostic information safely.
- Provide user-friendly messages.
- Use consistent error structures.
- Keep loading and empty states visually consistent.

A pending operation must not be displayed as successful.

---

# 16. Testing Strategy

Biterno uses a full testing strategy.

The goal is to test behavior and business correctness, not merely achieve a coverage percentage.

## 16.1 Unit Tests

Use Vitest for isolated logic.

Test:

- Financial calculations.
- Validation functions.
- Formatters.
- Business rules.
- Utility functions.
- Service behavior where appropriate.

Financial calculation tests must cover:

- Decimal precision.
- Rounding.
- Zero values.
- Large values.
- Invalid values.
- Boundary conditions.

## 16.2 Component Tests

Use React Testing Library.

Test:

- User interactions.
- Form validation.
- Loading states.
- Empty states.
- Error states.
- Accessibility-relevant behavior.
- Conditional rendering.

Avoid tests that depend heavily on internal implementation details.

## 16.3 Integration Tests

Test interactions between:

- Route Handlers.
- Validation.
- Services.
- Repositories.
- Authentication and authorization boundaries.

Verify both successful and unsuccessful requests.

## 16.4 End-to-End Tests

Use Playwright.

Important user journeys include:

- Authentication flow.
- Dashboard navigation.
- Market search.
- Instant exchange preview.
- Exchange confirmation.
- Wallet navigation.
- Deposit and withdrawal request flows.
- Transaction history.
- Profile and security interactions.
- Bots and pools navigation.

Use deterministic test fixtures.

Never run E2E tests against real financial accounts or real money.

## 16.5 Testing Rules

- Add tests with the feature, not weeks later.
- Fix failing tests before reporting completion.
- Never remove a failing test simply to make the test suite pass.
- Do not weaken assertions without justification.
- Do not use production credentials in tests.
- Keep test data isolated.
- Test important failure scenarios.
- Avoid relying exclusively on snapshots.

---

# 17. Performance Standards

Build for maintainability and practical performance.

- Avoid unnecessary client-side JavaScript.
- Prefer Server Components when appropriate.
- Avoid unnecessary re-renders.
- Use pagination for large datasets.
- Avoid loading large datasets when only a subset is required.
- Optimize images and assets.
- Use appropriate dynamic imports for genuinely heavy client-side functionality.
- Avoid unnecessary dependencies.
- Monitor bundle size when introducing significant libraries.
- Avoid expensive computations during rendering.
- Do not sacrifice security or financial correctness for perceived performance.

---

# 18. Documentation Standards

Maintain useful technical documentation.

Important documentation files may include:

```text
docs/
├── architecture.md
├── project-structure.md
├── api-conventions.md
├── security.md
├── data-model.md
├── testing.md
└── decisions/
```

Use Architecture Decision Records (ADRs) for significant architectural decisions.

Each important decision should document:

- Context.
- Decision.
- Alternatives considered.
- Consequences.

Do not create documentation that merely repeats the source code.

Documentation must remain synchronized with actual implementation.

---

# 19. AI Agent Operating Protocol

This section defines how you must work.

## 19.1 Before Starting Any Task

Always:

1. Read `AGENTS.md`.
2. Inspect the relevant project files.
3. Understand the existing architecture.
4. Identify dependencies and constraints.
5. Identify potential risks.
6. Present a plan for multi-step or architecture-sensitive work.

Do not assume that the project is empty.

Do not overwrite existing work without inspection.

## 19.2 During Implementation

- Work in small, logical steps.
- Respect existing conventions.
- Avoid unrelated modifications.
- Keep changes focused.
- Maintain strong typing.
- Add or update tests.
- Update documentation when necessary.
- Explain important trade-offs.

## 19.3 Approval Required

Request explicit approval before:

- Replacing the project architecture.
- Introducing a major dependency.
- Changing authentication strategy.
- Changing database technology.
- Making destructive data changes.
- Modifying important financial business rules.
- Removing existing features.
- Performing large-scale refactoring.
- Introducing real payment or blockchain integrations.

Do not block ordinary, low-risk implementation work with unnecessary approval requests.

## 19.4 After Implementation

Before reporting completion:

1. Run TypeScript checks.
2. Run ESLint.
3. Run relevant unit tests.
4. Run integration tests when applicable.
5. Run E2E tests when the change affects an important user journey.
6. Review the actual diff.
7. Check for accidental unrelated changes.
8. Update relevant documentation.

Report:

- What was implemented.
- Which files changed.
- Which tests were executed.
- Which checks passed.
- Which checks failed.
- Known limitations.
- Any pending decisions.

Never claim that a test passed unless it was actually executed successfully.

---

# 20. Git and Change Management

Follow these rules:

- Keep commits focused.
- Use meaningful commit messages.
- Avoid committing secrets or environment files.
- Do not rewrite shared Git history without permission.
- Do not force-push without explicit approval.
- Review changes before committing.
- Keep generated artifacts out of version control unless required.
- Do not mix unrelated features in one change.

Suggested commit conventions:

```text
feat: add instant exchange preview
fix: handle expired exchange quotes
refactor: separate wallet services
test: add exchange calculation tests
docs: update API conventions
chore: configure linting
```

---

# 21. Definition of Done

A feature is not complete merely because it renders correctly.

A feature is considered complete only when:

- It follows the approved architecture.
- It follows the approved design.
- It has appropriate TypeScript types.
- It validates external input.
- It handles relevant application states.
- It follows security requirements.
- It has appropriate automated tests.
- TypeScript checks pass.
- Lint checks pass.
- Relevant tests pass.
- It is responsive where required.
- Documentation is updated when necessary.
- No known critical issues remain unresolved.

If any requirement cannot be satisfied, explicitly report the limitation.

---

# 22. Current Project Development Rules

The project currently has no implemented backend.

Therefore:

1. Begin with project infrastructure.
2. Establish the design system before building all feature pages.
3. Implement shared layout and navigation.
4. Build typed domain models.
5. Define API contracts.
6. Create mock repositories and service boundaries.
7. Implement features incrementally.
8. Introduce persistence only after selecting and documenting the database.
9. Implement authentication and security before exposing protected production functionality.
10. Integrate real financial operations only after their business rules and infrastructure are approved.

Do not invent missing business requirements.

Ask for clarification when an unknown requirement materially affects architecture, security, financial correctness, or user experience.

---

# 23. Final Engineering Principle

**Build Biterno as a serious financial software product, not as a collection of attractive screens.**

Every implementation decision must support:

- Security.
- Financial correctness.
- Maintainability.
- Clear architecture.
- Type safety.
- Testability.
- Responsive usability.
- Future extensibility.

Follow these rules consistently throughout the entire project.

When uncertain, prefer the simplest secure and maintainable solution, document the decision, and ask for approval when it changes an established project constraint.

**End of Engineering Constitution.**