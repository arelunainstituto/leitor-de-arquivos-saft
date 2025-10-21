import React from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { test, expect, vi } from "vitest";
import { useRevolutTransactions } from "@/hooks/revolut/useTransactionsQuery";

vi.mock("@/lib/api/services/revolut", () => ({
  getTransactions: vi.fn(async () => ({
    ok: true,
    status: 200,
    data: [
      {
        id: "tx_001",
        created_at: new Date().toISOString(),
        completed_at: new Date().toISOString(),
        type: "card_payment",
        state: "completed",
        amount: -150.5,
        currency: "EUR",
        description: "Compra supermercado",
        merchant: { name: "Supermarket" },
      },
    ],
  })),
}));

const queryClient = new QueryClient();
function Wrapper({ children }: { children: React.ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

test("useRevolutTransactions returns mocked transactions", async () => {
  const { result } = renderHook(() => useRevolutTransactions({ account_id: "acc_001" }), { wrapper: Wrapper });
  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  expect(result.current.data).toHaveLength(1);
  expect(result.current.data?.[0].id).toBe("tx_001");
});