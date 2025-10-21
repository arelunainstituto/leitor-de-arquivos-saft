import { z } from "zod";
import { DebugStore } from "@/lib/debug/store";
import {
  AccountSchema,
  BalanceSchema,
  TransactionsPageSchema,
  CreatePaymentInputSchema,
  PaymentSchema,
  RateSchema,
  ExchangeQuoteInputSchema,
  ExchangeQuoteSchema,
  ExchangeExecuteInputSchema,
  ExchangeExecuteResultSchema,
  CounterpartySchema,
  CardSchema,
  WebhookConfigSchema,
  RoleSchema,
  MemberSchema,
  ScheduledPaymentSchema,
} from "@/lib/revolut/schemas";

export type HttpMethod = "GET" | "POST" | "PATCH" | "DELETE";

const BASE_URL = process.env.NEXT_PUBLIC_REVOLUT_API_BASE || "https://api.revolut.com/business";
const ENV = process.env.NEXT_PUBLIC_REVOLUT_ENV || "sandbox";

const DEFAULT_TIMEOUT_MS = 10000;
const DEFAULT_RETRIES = 2;

type RequestOptions<T> = {
  method?: HttpMethod;
  body?: unknown;
  signal?: AbortSignal;
  timeoutMs?: number;
  retries?: number;
  headers?: Record<string, string>;
  schema?: z.ZodType<T>;
};

async function getAuthHeader() {
  // NOTE: replace with real OAuth2/JWT logic when backend proxy is available
  const token = (window as any).__REVOLUT_TOKEN || process.env.NEXT_PUBLIC_REVOLUT_API_TOKEN || "mock-token";
  DebugStore.setAuthState({ token: "***redacted***", exp: Date.now() + 3600_000, scopes: ["accounts", "transactions", "payments"] });
  return { Authorization: `Bearer ${token}` };
}

async function sleep(ms: number) {
  return new Promise((res) => setTimeout(res, ms));
}

function buildUrl(path: string, query?: Record<string, string | number | undefined>) {
  const base = BASE_URL.replace(/\/$/, "");
  const url = new URL(`${base}${path.startsWith("/") ? path : `/${path}`}`);
  if (query) {
    for (const [k, v] of Object.entries(query)) {
      if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
    }
  }
  return url.toString();
}

export async function request<T>(path: string, opts: RequestOptions<T> = {}) {
  const method: HttpMethod = opts.method || "GET";
  const retries = opts.retries ?? DEFAULT_RETRIES;
  const timeoutMs = opts.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const controller = new AbortController();
  const signal = opts.signal || controller.signal;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "X-Env": ENV,
    ...(await getAuthHeader()),
    ...(opts.headers || {}),
  };
  const url = buildUrl(path);

  let attempts = 0;
  let lastError: any = null;
  const startedAt = performance.now();

  while (attempts <= retries) {
    attempts += 1;
    try {
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      const res = await fetch(url, {
        method,
        headers,
        body: opts.body ? JSON.stringify(opts.body) : undefined,
        signal,
      });
      clearTimeout(timer);

      const endedAt = performance.now();
      const durationMs = endedAt - startedAt;
      const contentType = res.headers.get("content-type") || "";
      const isJson = contentType.includes("application/json") || contentType.includes("application/problem+json");
      const data = isJson ? await res.json() : await res.text();

      DebugStore.addLog({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        method,
        url,
        status: res.status,
        ok: res.ok,
        attempts,
        durationMs,
        startedAt,
        endedAt,
        requestHeaders: headers,
        responseHeaders: Object.fromEntries(res.headers.entries()),
        requestBody: opts.body,
        responseBody: data,
        error: res.ok ? null : { name: "HTTPError", message: (data && (data.message || data.error)) || String(res.status), code: String(res.status) },
      });

      if (!res.ok) {
        if (shouldRetry(res.status) && attempts <= retries) {
          await sleep(backoff(attempts));
          continue;
        }
        const err = new Error(`HTTP ${res.status}`);
        (err as any).status = res.status;
        (err as any).details = data;
        throw err;
      }

      if (opts.schema) {
        const parsed = opts.schema.safeParse(data);
        if (!parsed.success) {
          const err = new Error("ValidationError");
          (err as any).details = parsed.error.flatten();
          throw err;
        }
        return parsed.data as T;
      }
      return data as T;
    } catch (e: any) {
      lastError = e;
      if (e?.name === "AbortError") {
        if (attempts <= retries) {
          await sleep(backoff(attempts));
          continue;
        }
        break;
      }
      // Network or validation error
      if (attempts <= retries) {
        await sleep(backoff(attempts));
        continue;
      }
      break;
    }
  }
  throw lastError ?? new Error("Request failed");
}

function backoff(attempt: number) {
  return Math.min(500 * Math.pow(2, attempt - 1), 4000);
}

function shouldRetry(status: number) {
  return status === 429 || (status >= 500 && status < 600);
}

// Typed client functions
export const RevolutClient = {
  // Accounts
  getAccounts: () => request("/accounts", { schema: z.array(AccountSchema) }),
  getAccountById: (id: string) => request(`/accounts/${id}`, { schema: AccountSchema }),
  getBalance: (id: string) => request(`/accounts/${id}/balance`, { schema: BalanceSchema }),

  // Transactions
  getTransactions: (query?: { account_id?: string; cursor?: string; limit?: number }) =>
    request("/transactions", { schema: TransactionsPageSchema, headers: {}, body: query, method: "POST" }),

  // Counterparties
  listCounterparties: () => request("/counterparties", { schema: z.array(CounterpartySchema) }),
  createCounterparty: (input: z.infer<typeof CounterpartySchema>) => request("/counterparties", { method: "POST", body: input, schema: CounterpartySchema }),
  updateCounterparty: (id: string, input: Partial<z.infer<typeof CounterpartySchema>>) => request(`/counterparties/${id}`, { method: "PATCH", body: input, schema: CounterpartySchema }),
  deleteCounterparty: (id: string) => request(`/counterparties/${id}`, { method: "DELETE" }),

  // Payments
  createPayment: (input: z.infer<typeof CreatePaymentInputSchema>) => request("/payments", { method: "POST", body: input, schema: PaymentSchema }),
  createPaymentDraft: (input: z.infer<typeof CreatePaymentInputSchema>) => request("/payments/draft", { method: "POST", body: input, schema: PaymentSchema }),
  getPayment: (id: string) => request(`/payments/${id}`, { schema: PaymentSchema }),
  submitPayment: (id: string) => request(`/payments/${id}/submit`, { method: "POST", schema: PaymentSchema }),
  approvePayment: (id: string) => request(`/payments/${id}/approve`, { method: "POST", schema: PaymentSchema }),
  cancelPayment: (id: string) => request(`/payments/${id}/cancel`, { method: "POST", schema: PaymentSchema }),

  // Cards
  listCards: () => request("/cards", { schema: z.array(CardSchema) }),
  issueCard: (input: any) => request("/cards", { method: "POST", body: input, schema: CardSchema }),
  pauseCard: (id: string) => request(`/cards/${id}/pause`, { method: "POST", schema: CardSchema }),
  resumeCard: (id: string) => request(`/cards/${id}/resume`, { method: "POST", schema: CardSchema }),
  updateCardLimits: (id: string, limits: any) => request(`/cards/${id}/limits`, { method: "POST", body: limits, schema: CardSchema }),

  // FX
  getRates: (pair?: string) => request("/rates", { schema: z.array(RateSchema) }),
  exchangeQuote: (input: z.infer<typeof ExchangeQuoteInputSchema>) => request("/exchange", { method: "POST", body: { action: "quote", ...input }, schema: ExchangeQuoteSchema }),
  exchangeExecute: (input: z.infer<typeof ExchangeExecuteInputSchema>) => request("/exchange", { method: "POST", body: { action: "execute", ...input }, schema: ExchangeExecuteResultSchema }),

  // Webhooks
  listWebhooks: () => request("/webhooks", { schema: z.array(WebhookConfigSchema) }),
  registerWebhook: (input: z.infer<typeof WebhookConfigSchema>) => request("/webhooks", { method: "POST", body: input, schema: WebhookConfigSchema }),
  deleteWebhook: (id: string) => request(`/webhooks/${id}`, { method: "DELETE" }),

  // Team & Members
  listRoles: () => request("/roles", { schema: z.array(RoleSchema) }),
  listMembers: () => request("/members", { schema: z.array(MemberSchema) }),
  createMember: (input: z.infer<typeof MemberSchema>) => request("/members", { method: "POST", body: input, schema: MemberSchema }),
  updateMember: (id: string, input: Partial<z.infer<typeof MemberSchema>>) => request(`/members/${id}`, { method: "PATCH", body: input, schema: MemberSchema }),
  deleteMember: (id: string) => request(`/members/${id}`, { method: "DELETE" }),

  // Schedules
  listSchedules: () => request("/schedules", { schema: z.array(ScheduledPaymentSchema) }),
  createSchedule: (input: z.infer<typeof ScheduledPaymentSchema>) => request("/schedules", { method: "POST", body: input, schema: ScheduledPaymentSchema }),
  updateSchedule: (id: string, input: Partial<z.infer<typeof ScheduledPaymentSchema>>) => request(`/schedules/${id}`, { method: "PATCH", body: input, schema: ScheduledPaymentSchema }),
  deleteSchedule: (id: string) => request(`/schedules/${id}`, { method: "DELETE" }),
};