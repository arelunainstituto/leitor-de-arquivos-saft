import React from "react";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { test, expect, vi } from "vitest";
import { useRevolutRate } from "@/hooks/revolut/useRateQuery";

vi.mock("@/lib/api/services/revolut", () => ({
  getRate: vi.fn(async (pair: string) => ({
    ok: true,
    status: 200,
    data: { pair, rate: 1.08, timestamp: new Date().toISOString() },
  })),
}));

const queryClient = new QueryClient();
function Wrapper({ children }: { children: React.ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

test("useRevolutRate returns mocked rate", async () => {
  const { result } = renderHook(() => useRevolutRate("EUR-USD"), { wrapper: Wrapper });
  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  expect(result.current.data?.rate).toBe(1.08);
});