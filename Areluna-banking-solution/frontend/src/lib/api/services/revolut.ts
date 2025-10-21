import { z } from "zod";
import { ApiClient } from "../client";

// Base URL for Revolut Business API (mocked via MSW in dev if not configured)
const BASE = process.env.NEXT_PUBLIC_REVOLUT_API_BASE ?? "https://api.revolut.com/business";

// Assumption: Account shape based on Revolut docs (documented in README)
export const RevolutAccountSchema = z.object({
  id: z.string(),
  name: z.string(),
  currency: z.string(),
  balance: z.number(),
  iban: z.string().nullable().optional(),
  type: z.enum(["current", "savings", "merchant"]).optional(),
});
export type RevolutAccount = z.infer<typeof RevolutAccountSchema>;

export const RevolutTransactionSchema = z.object({
  id: z.string(),
  created_at: z.string(),
  completed_at: z.string().nullable().optional(),
  type: z.string(),
  state: z.enum(["completed", "pending", "reverted", "declined"]).optional(),
  amount: z.number(),
  currency: z.string(),
  description: z.string().nullable().optional(),
  merchant: z.object({ name: z.string().nullable().optional() }).optional(),
});
export type RevolutTransaction = z.infer<typeof RevolutTransactionSchema>;

export const RevolutPaymentCreateSchema = z.object({
  request_id: z.string(),
  amount: z.number().positive(),
  currency: z.string(),
  receiver: z.object({
    iban: z.string().optional(),
    account_id: z.string().optional(),
    address: z.string().nullable().optional(),
    name: z.string(),
  }),
  reference: z.string().optional(),
});
export type RevolutPaymentCreate = z.infer<typeof RevolutPaymentCreateSchema>;

export const RevolutPaymentResponseSchema = z.object({
  id: z.string(),
  state: z.enum(["created", "pending", "completed", "rejected"]).optional(),
});
export type RevolutPaymentResponse = z.infer<typeof RevolutPaymentResponseSchema>;

export const RevolutTransferSchema = z.object({
  request_id: z.string(),
  amount: z.number().positive(),
  currency: z.string(),
  source_account_id: z.string(),
  target_account_id: z.string(),
  reference: z.string().optional(),
});
export type RevolutTransfer = z.infer<typeof RevolutTransferSchema>;

export const RevolutTransferResponseSchema = z.object({ id: z.string(), state: z.string().optional() });
export type RevolutTransferResponse = z.infer<typeof RevolutTransferResponseSchema>;

export const RevolutRateSchema = z.object({
  pair: z.string(),
  rate: z.number(),
  timestamp: z.string(),
});
export type RevolutRate = z.infer<typeof RevolutRateSchema>;

export const RevolutAccountsResponseSchema = z.array(RevolutAccountSchema);
export const RevolutTransactionsResponseSchema = z.array(RevolutTransactionSchema);

export const revolutClient = new ApiClient({
  baseUrl: BASE,
  getAuthToken: () => process.env.NEXT_PUBLIC_REVOLUT_API_TOKEN ?? null, // For demo only; real apps must NOT expose tokens client-side
});

export async function getAccounts() {
  return revolutClient.request<z.infer<typeof RevolutAccountsResponseSchema>>("/accounts", RevolutAccountsResponseSchema, {
    method: "GET",
  });
}

export async function getTransactions(params: { account_id?: string; from?: string; to?: string; limit?: number }) {
  return revolutClient.request<z.infer<typeof RevolutTransactionsResponseSchema>>("/transactions", RevolutTransactionsResponseSchema, {
    method: "GET",
    query: params,
  });
}

export async function createPayment(body: RevolutPaymentCreate) {
  return revolutClient.request<RevolutPaymentResponse, RevolutPaymentCreate>("/payments", RevolutPaymentResponseSchema, {
    method: "POST",
    body,
  });
}

export async function createTransfer(body: RevolutTransfer) {
  return revolutClient.request<RevolutTransferResponse, RevolutTransfer>("/transfers", RevolutTransferResponseSchema, {
    method: "POST",
    body,
  });
}

export async function getRate(pair: string) {
  return revolutClient.request<RevolutRate>(`/rates/${pair}`, RevolutRateSchema, { method: "GET" });
}