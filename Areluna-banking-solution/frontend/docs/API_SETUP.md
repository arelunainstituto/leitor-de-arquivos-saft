# Frontend API Setup

Follow these steps to configure local development with backend and Revolut API integrations.

## 1) Environment variables

Copy `.env.example` to `.env.local` and set real values as needed:

```
cp .env.example .env.local
```

Edit `.env.local`:

- `NEXT_PUBLIC_BACKEND_URL`: Backend base URL (e.g., http://localhost:4000)
- `NEXT_PUBLIC_REVOLUT_API_BASE`: Revolut Business API base
- `NEXT_PUBLIC_REVOLUT_API_TOKEN`: Revolut Business API token (sandbox or production)
- `NEXT_PUBLIC_LOCALE`: Optional locale (default pt-PT)

## 2) Run services

- Backend (NestJS):
  - In `backend/` folder: `npm run start:dev`
- Frontend (Next.js):
  - In `frontend/` folder: `npm run dev` then open http://localhost:3000/

## 3) MSW (Mock Service Worker)

MSW is enabled in development via `src/app/providers.tsx` and handlers in `src/mocks/handlers.ts`.

- To (re)generate the worker script: `npm run msw:init`
- Handlers include mock responses for:
  - Backend health: `${NEXT_PUBLIC_BACKEND_URL}/health`
  - Revolut accounts, transactions, payments, transfers, rates

## 4) Navigation and pages

- Dashboard: `/dashboard`
- Backend health: `/dashboard/backend/health`
- Revolut Accounts: `/dashboard/revolut/accounts`
- Revolut Transactions: `/dashboard/revolut/transactions`
- Revolut Payments: `/dashboard/revolut/payments`
- Revolut Transfers: `/dashboard/revolut/transfers`
- Revolut Exchange: `/dashboard/revolut/exchange`
- API Explorer: `/dev/api-explorer`

## 5) Testing

- Unit/integration tests (Vitest):
  - Config: `vitest.config.ts`
  - Setup: `src/setupTests.ts` (starts MSW server)
  - Run: `npm run test:unit`

- E2E (Playwright): planned under `tests/e2e/` (to be added)

## 6) Troubleshooting

- If API calls fail, confirm `.env.local` values and that services are running
- In development, MSW will mock Revolut endpoints; disable/change handlers if testing against real APIs
- Check the browser console and terminal for errors