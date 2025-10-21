import React from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, test, expect, vi } from "vitest";
import { useRevolutAccounts } from "@/hooks/revolut/useAccountsQuery";

// Mock network call to avoid relying on MSW in unit test
vi.mock("@/lib/api/services/revolut", () => ({
  getAccounts: vi.fn(async () => ({
    ok: true,
    status: 200,
    data: [
      {
        id: "acc_001",
        name: "Conta EUR",
        currency: "EUR",
        balance: 10500.25,
        iban: "PT50000201231234567890165",
        type: "current",
      },
      {
        id: "acc_002",
        name: "Conta USD",
        currency: "USD",
        balance: 8200,
        iban: null,
        type: "current",
      },
    ],
  })),
}));

const queryClient = new QueryClient();

function Wrapper({ children }: { children: React.ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

beforeEach(() => {
  process.env.NEXT_PUBLIC_REVOLUT_API_BASE = "https://api.revolut.com/business";
  process.env.NEXT_PUBLIC_REVOLUT_API_TOKEN = "test-token";
});

test("useRevolutAccounts returns mocked accounts", async () => {
  const { result } = renderHook(() => useRevolutAccounts(), { wrapper: Wrapper });
  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  expect(result.current.data?.length).toBeGreaterThan(0);
});