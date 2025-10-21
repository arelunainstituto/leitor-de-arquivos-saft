import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// Force queries to be enabled in tests
vi.mock("@/hooks/useMswReady", () => ({ useMswReady: () => true }));

import { PaymentsSection } from "@/components/revolut/PaymentsSection";
import { useTransactionsInfiniteQuery } from "@/lib/revolut/hooks/transactions";
import { RevolutClient } from "@/lib/revolut/client";

function withClient(ui: React.ReactElement, client: QueryClient) {
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

function TransactionsLoader() {
  // Mount a transactions query so approvals can optimistically update it
  useTransactionsInfiniteQuery();
  return null;
}

describe("PaymentsSection", () => {
  it("creates a draft and displays it", async () => {
    const client = new QueryClient();
    // Stub network for payments
    vi.spyOn(RevolutClient, "createPaymentDraft").mockResolvedValue({
      id: "pay_test_1",
      request_id: null as any,
      amount: 123.45,
      currency: "EUR",
      source_account_id: "acc_001",
      target_account_id: "acc_002",
      counterparty_id: null as any,
      reference: "Teste",
      state: "draft",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as any);

    const { container } = withClient(
      <>
        <PaymentsSection />
        <TransactionsLoader />
      </>,
      client
    );

    // Fill form fields using name attributes from react-hook-form
    const amountInput = container.querySelector('input[name="amount"]') as HTMLInputElement;
    const currencyInput = container.querySelector('input[name="currency"]') as HTMLInputElement;
    const sourceInput = container.querySelector('input[name="source_account_id"]') as HTMLInputElement;
    const targetInput = container.querySelector('input[name="target_account_id"]') as HTMLInputElement;
    const refInput = container.querySelector('input[name="reference"]') as HTMLInputElement;

    fireEvent.change(amountInput, { target: { value: "123.45" } });
    fireEvent.change(currencyInput, { target: { value: "EUR" } });
    fireEvent.change(sourceInput, { target: { value: "acc_001" } });
    fireEvent.change(targetInput, { target: { value: "acc_002" } });
    fireEvent.change(refInput, { target: { value: "Teste" } });

    // Submit the form
    fireEvent.click(screen.getByRole("button", { name: /guardar como draft/i }));

    // Draft panel should appear
    await screen.findByText(/Draft criado/i);
    // State should be 'draft'
    expect(screen.getByText(/Estado:/i).textContent).toMatch(/draft/);
  });

  it("approves a draft and optimistically prepends a transaction", async () => {
    const client = new QueryClient();
    // Stub network for payments
    vi.spyOn(RevolutClient, "createPaymentDraft").mockResolvedValue({
      id: "pay_test_2",
      request_id: null as any,
      amount: 50,
      currency: "EUR",
      source_account_id: "acc_001",
      target_account_id: null as any,
      counterparty_id: null as any,
      reference: "Teste",
      state: "draft",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as any);
    vi.spyOn(RevolutClient, "approvePayment").mockResolvedValue({
      id: "pay_test_2",
      request_id: null as any,
      amount: 50,
      currency: "EUR",
      source_account_id: "acc_001",
      target_account_id: null as any,
      counterparty_id: null as any,
      reference: "Pagamento aprovado",
      state: "approved",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as any);

    const { container } = withClient(
      <>
        <PaymentsSection />
        <TransactionsLoader />
      </>,
      client
    );

    // Fill and submit to create a draft
    const amountInput = container.querySelector('input[name="amount"]') as HTMLInputElement;
    const sourceInput = container.querySelector('input[name="source_account_id"]') as HTMLInputElement;
    fireEvent.change(amountInput, { target: { value: "50" } });
    fireEvent.change(sourceInput, { target: { value: "acc_001" } });
    fireEvent.click(screen.getByRole("button", { name: /guardar como draft/i }));

    await screen.findByText(/Draft criado/i);

    // Seed transactions cache with an initial page so optimistic update can prepend
    client.setQueryData(["revolut", "transactions", undefined], {
      pages: [
        {
          items: [
            {
              id: "tx_seed",
              created_at: new Date().toISOString(),
              completed_at: null,
              type: "transfer_in",
              state: "pending",
              amount: 2000,
              currency: "EUR",
              description: "Seeded",
              account_id: "acc_001",
            },
          ],
          next_cursor: null,
        },
      ],
      pageParams: [undefined],
    } as any);

    // Click approve
    fireEvent.click(screen.getByRole("button", { name: /aprovar/i }));

    // Wait for optimistic transaction to be prepended
    await waitFor(() => {
      const queries = client.getQueriesData({ queryKey: ["revolut", "transactions"] });
      expect(queries.length).toBeGreaterThan(0);
      const data = queries[0][1] as any;
      const firstItem = data?.pages?.[0]?.items?.[0];
      expect(firstItem).toBeTruthy();
      expect(firstItem.description).toContain("Pagamento aprovado");
      expect(firstItem.type).toBe("payment");
      expect(firstItem.state).toBe("completed");
    });
  });
});