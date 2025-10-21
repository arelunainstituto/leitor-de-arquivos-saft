# Frontend (Next.js)

A Next.js 15 app with React Query and MSW to explore backend health and Revolut Business API flows (accounts, transactions, payments, transfers, exchange). Includes an API Explorer UI and testing via Vitest and Playwright.

## Prerequisites
- Node.js 20+
- npm (or pnpm/yarn)

## Environment Setup
1. Copy the example environment file:
   
   cp .env.example .env.local

2. Adjust values as needed:
   - NEXT_PUBLIC_BACKEND_URL: Base URL for your backend (e.g. http://localhost:4000)
   - NEXT_PUBLIC_REVOLUT_API_BASE: Revolut API base (defaults to https://api.revolut.com/business)
   - NEXT_PUBLIC_REVOLUT_API_TOKEN: Demo-only token for authorization header (optional; MSW mocks ignore it)
   - NEXT_PUBLIC_LOCALE: UI locale (e.g. pt-PT)

Notes:
- In development, MSW mocks the Revolut endpoints so you can explore the UI without real credentials.
- Do not expose real production tokens client-side.

## Run Development Server
- Initialize MSW worker once (kept under public/mockServiceWorker.js):
  
  npm run msw:init

- Start Next.js dev server:
  
  npm run dev

Open http://localhost:3000/dashboard to navigate.

### Key Pages
- Dashboard: /dashboard
- Backend Health: /dashboard/backend/health
- Revolut Accounts: /dashboard/revolut/accounts
- Revolut Transactions: /dashboard/revolut/transactions
- Revolut Payments: /dashboard/revolut/payments
- Revolut Transfers: /dashboard/revolut/transfers
- Revolut Exchange: /dashboard/revolut/exchange
- API Explorer: /dev/api-explorer

## Testing
### Unit tests (Vitest)
- One-time setup is already wired in vitest.config.ts and src/setupTests.ts.
- Run unit tests:
  
  npm test
  
- Watch mode:
  
  npm run test:watch

Notes:
- Unit tests mock API calls where helpful (e.g., getAccounts) to be deterministic.
- MSW server is configured in src/setupTests.ts for broader integration tests.

### End-to-End (Playwright)
- Install Playwright browsers (first time):
  
  npx playwright install

- Run E2E tests (uses dev server, reuses existing if running):
  
  npm run test:e2e

## Project Structure Highlights
- src/hooks/revolut/*: React Query hooks for Revolut flows.
- src/app/dashboard/*: UI pages for dashboard and Revolut features.
- src/lib/api/*: Minimal client, services and endpoint catalog.
- src/mocks/*: MSW handlers for Revolut and health endpoints.
- docs/API_SETUP.md: Complementary setup & navigation guide.

## Notes
- The Exchange page expects pairs like "EUR-USD" (with a hyphen). Using a slash ("EUR/USD") will not match the mock route.
- The API Explorer provides quick links to each endpoint and associated hooks.
