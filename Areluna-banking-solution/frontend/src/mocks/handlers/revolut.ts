import { http, HttpResponse } from "msw";

// Helper: read current MSW simulation mode, default to success
function getMode(): "success" | "429" | "5xx" | "timeout" | "validation" | "401" {
  if (typeof window !== "undefined") {
    const mode = (window as any).__MSW_MODE as any;
    if (mode) return mode;
  }
  return "success";
}

async function maybeDelayForTimeout() {
  const mode = getMode();
  if (mode === "timeout") {
    await new Promise((res) => setTimeout(res, 15000));
  }
}

function errorJson(status: number, message: string, extra?: Record<string, any>) {
  return HttpResponse.json({ message, ...(extra || {}) }, { status, headers: { "content-type": "application/problem+json" } });
}

// Mock data (kept local to this module)
const accounts = [
  { id: "acc_001", name: "Conta EUR", currency: "EUR", balance: 10500.25, iban: "PT50000201231234567890165", type: "current" },
  { id: "acc_002", name: "Conta USD", currency: "USD", balance: 8200.0, iban: null, type: "current" },
];

const transactions: Array<any> = [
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
    account_id: "acc_001",
  },
  {
    id: "tx_002",
    created_at: new Date().toISOString(),
    completed_at: null,
    type: "transfer_in",
    state: "pending",
    amount: 2000,
    currency: "EUR",
    description: "Transferência recebida",
    merchant: { name: null },
    account_id: "acc_001",
  },
];

const counterparties: Array<any> = [
  {
    id: "cp_001",
    name: "Fornecedor Alpha",
    type: "business",
    email: "alpha@example.com",
    phone: null,
    bank_details: {
      iban: "PT50AAAA00001111222233333",
      bic: "AAAAZZZZ",
      account_number: "12345678",
      sort_code: "12-34-56",
      routing_number: "100000000",
    },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "cp_002",
    name: "Cliente Beta",
    type: "individual",
    email: "beta@example.com",
    phone: "+351999999999",
    bank_details: {},
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

const cards = [
  { id: "card_001", type: "virtual", status: "active", currency: "EUR", last4: "1234", holder: "Equipe Finance", created_at: new Date().toISOString() },
  { id: "card_002", type: "physical", status: "paused", currency: "EUR", last4: "5678", holder: "Compras", created_at: new Date().toISOString() },
];

const rates = [
  { pair: "EUR-USD", rate: 1.08, timestamp: new Date().toISOString() },
  { pair: "USD-EUR", rate: 0.93, timestamp: new Date().toISOString() },
  { pair: "EUR-GBP", rate: 0.86, timestamp: new Date().toISOString() },
];

const webhooks = [
  { id: "wh_001", url: "http://localhost:3001/api/webhooks/revolut", secret: "mock-secret", created_at: new Date().toISOString() },
];

// Team & Members
const roles = [
  { id: "role_admin", name: "Admin" },
  { id: "role_finance", name: "Finance" },
  { id: "role_viewer", name: "Viewer" },
];
const members: Array<any> = [
  { id: "mem_001", email: "alice@example.com", name: "Alice", role_id: "role_finance" },
  { id: "mem_002", email: "bob@example.com", name: "Bob", role_id: "role_viewer" },
];

// Schedules
const schedules: Array<any> = [
  { id: "sch_001", payment_id: "pay_123", scheduled_for: new Date(Date.now() + 86400_000).toISOString(), recurrence: null, state: "scheduled" },
];

// Apply common error modes
function maybeErrorForMode() {
  const mode = getMode();
  if (mode === "401") return errorJson(401, "Unauthorized");
  if (mode === "429") return errorJson(429, "Too Many Requests", { retry_after: 2 });
  if (mode === "5xx") return errorJson(500, "Internal Server Error");
  return null;
}

export const revolutHandlers = [
  // Accounts
  http.get("https://api.revolut.com/business/accounts", async () => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    return HttpResponse.json(accounts, { status: 200 });
  }),

  // Transactions GET
  http.get("https://api.revolut.com/business/transactions", async ({ request }) => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    const url = new URL(request.url);
    const accountId = url.searchParams.get("account_id");
    const filtered = accountId ? transactions.filter((t) => t.account_id === accountId) : transactions;
    return HttpResponse.json(filtered, { status: 200 });
  }),

  // Transactions POST (paged)
  http.post("https://api.revolut.com/business/transactions", async ({ request }) => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    const body = (await request.json().catch(() => ({}))) as Record<string, any>;
    const accountId = body?.account_id as string | undefined;
    const filtered = accountId ? transactions.filter((t) => t.account_id === accountId) : transactions;
    return HttpResponse.json({ items: filtered, next_cursor: null }, { status: 200 });
  }),

  // Counterparties
  http.get("https://api.revolut.com/business/counterparties", async () => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    return HttpResponse.json(counterparties, { status: 200 });
  }),
  http.post("https://api.revolut.com/business/counterparties", async ({ request }) => {
    await maybeDelayForTimeout();
    const mode = getMode();
    if (mode === "validation") {
      return errorJson(422, "Validation failed", { errors: [{ field: "name", message: "Required" }] });
    }
    const err = maybeErrorForMode();
    if (err) return err;
    const body = (await request.json().catch(() => ({}))) as Record<string, any>;
    const cp = {
      id: `cp_${Date.now()}`,
      name: body?.name ?? "Nova Entidade",
      type: body?.type ?? "business",
      email: body?.email ?? null,
      phone: body?.phone ?? null,
      bank_details: body?.bank_details ?? {},
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    counterparties.unshift(cp);
    return HttpResponse.json(cp, { status: 201 });
  }),
  http.patch("https://api.revolut.com/business/counterparties/:id", async ({ params, request }) => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    const id = params.id as string;
    const body = (await request.json().catch(() => ({}))) as Record<string, any>;
    const idx = counterparties.findIndex((c) => c.id === id);
    if (idx === -1) return HttpResponse.json({ message: "Not found" }, { status: 404 });
    counterparties[idx] = { ...counterparties[idx], ...body, updated_at: new Date().toISOString() };
    return HttpResponse.json(counterparties[idx], { status: 200 });
  }),
  http.delete("https://api.revolut.com/business/counterparties/:id", async ({ params }) => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    const id = params.id as string;
    const idx = counterparties.findIndex((c) => c.id === id);
    if (idx !== -1) counterparties.splice(idx, 1);
    return HttpResponse.text("", { status: 204 });
  }),

  // Payments: create
  http.post("https://api.revolut.com/business/payments", async ({ request }) => {
    await maybeDelayForTimeout();
    const mode = getMode();
    if (mode === "validation") return errorJson(422, "Validation failed", { errors: [{ field: "amount", message: "Must be positive" }] });
    const err = maybeErrorForMode();
    if (err) return err;
    const body = (await request.json()) as Record<string, any>;
    const payment = {
      id: `pay_${Date.now()}`,
      request_id: body?.request_id ?? null,
      amount: body?.amount ?? 0,
      currency: body?.currency ?? "EUR",
      source_account_id: body?.source_account_id ?? "acc_001",
      target_account_id: body?.target_account_id ?? null,
      counterparty_id: body?.counterparty_id ?? null,
      reference: body?.reference ?? null,
      state: "created",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    return HttpResponse.json(payment, { status: 201 });
  }),

  // Payments: draft
  http.post("https://api.revolut.com/business/payments/draft", async ({ request }) => {
    await maybeDelayForTimeout();
    const mode = getMode();
    if (mode === "validation") return errorJson(422, "Validation failed", { errors: [{ field: "currency", message: "Invalid" }] });
    const err = maybeErrorForMode();
    if (err) return err;
    const body = (await request.json()) as Record<string, any>;
    const payment = {
      id: `pay_${Date.now()}`,
      request_id: body?.request_id ?? null,
      amount: body?.amount ?? 0,
      currency: body?.currency ?? "EUR",
      source_account_id: body?.source_account_id ?? "acc_001",
      target_account_id: body?.target_account_id ?? null,
      counterparty_id: body?.counterparty_id ?? null,
      reference: body?.reference ?? null,
      state: "draft",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    return HttpResponse.json(payment, { status: 201 });
  }),

  // Payments: approve
  http.post("https://api.revolut.com/business/payments/:id/approve", async ({ params }) => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    const id = params.id as string;
    const approved = {
      id,
      request_id: null,
      amount: 250,
      currency: "EUR",
      source_account_id: "acc_001",
      target_account_id: null,
      counterparty_id: null,
      reference: "Pagamento aprovado",
      state: "approved",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    return HttpResponse.json(approved, { status: 200 });
  }),

  // Cards
  http.get("https://api.revolut.com/business/cards", async () => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    return HttpResponse.json(cards, { status: 200 });
  }),
  http.post("https://api.revolut.com/business/cards/:id/pause", async ({ params }) => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    const id = params.id as string;
    const card = cards.find((c) => c.id === id);
    if (!card) return HttpResponse.json({ message: "Not found" }, { status: 404 });
    card.status = "paused" as any;
    return HttpResponse.json(card, { status: 200 });
  }),
  http.post("https://api.revolut.com/business/cards/:id/resume", async ({ params }) => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    const id = params.id as string;
    const card = cards.find((c) => c.id === id);
    if (!card) return HttpResponse.json({ message: "Not found" }, { status: 404 });
    card.status = "active" as any;
    return HttpResponse.json(card, { status: 200 });
  }),

  // FX rates
  http.get("https://api.revolut.com/business/rates", async () => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    return HttpResponse.json(rates, { status: 200 });
  }),
  http.get("https://api.revolut.com/business/rates/:pair", async ({ params }) => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    const pair = params.pair as string;
    const rateObj = rates.find((r) => r.pair === pair) || { pair, rate: 0, timestamp: new Date().toISOString() };
    return HttpResponse.json(rateObj, { status: 200 });
  }),

  // FX quote/execute
  http.post("https://api.revolut.com/business/exchange", async ({ request }) => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    const body = (await request.json().catch(() => ({}))) as Record<string, any>;
    const action = body?.action as string | undefined;
    if (action === "quote") {
      const pair = `${body?.from_currency}-${body?.to_currency}`;
      const rateObj = rates.find((r) => r.pair === pair) || { pair, rate: 1, timestamp: new Date().toISOString() };
      const estimated = Math.round((body?.from_amount || 0) * (rateObj.rate || 1) * 100) / 100;
      return HttpResponse.json({ quote_id: `qt_${Date.now()}`, rate: rateObj.rate, estimated, timestamp: new Date().toISOString() }, { status: 200 });
    }
    if (action === "execute") {
      const pair = `${body?.from_currency}-${body?.to_currency}`;
      const rateObj = rates.find((r) => r.pair === pair) || { pair, rate: 1, timestamp: new Date().toISOString() };
      const received = Math.round((body?.from_amount || 0) * (rateObj.rate || 1) * 100) / 100;
      return HttpResponse.json({ trade_id: `tr_${Date.now()}`, from_currency: body?.from_currency, to_currency: body?.to_currency, from_amount: body?.from_amount || 0, to_amount: received, rate: rateObj.rate, timestamp: new Date().toISOString() }, { status: 200 });
    }
    return HttpResponse.json({ message: "Invalid action" }, { status: 400 });
  }),

  // Webhooks
  http.get("https://api.revolut.com/business/webhooks", async () => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    return HttpResponse.json(webhooks, { status: 200 });
  }),
  http.post("https://api.revolut.com/business/webhooks", async ({ request }) => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    const body = (await request.json().catch(() => ({}))) as Record<string, any>;
    const wh = { id: `wh_${Date.now()}`, url: body?.url || "http://localhost:3001/api/webhooks/revolut", secret: body?.secret || "mock-secret", created_at: new Date().toISOString() };
    webhooks.unshift(wh);
    return HttpResponse.json(wh, { status: 201 });
  }),
  http.delete("https://api.revolut.com/business/webhooks/:id", async ({ params }) => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    const id = params.id as string;
    const idx = webhooks.findIndex((w) => w.id === id);
    if (idx !== -1) webhooks.splice(idx, 1);
    return HttpResponse.text("", { status: 204 });
  }),

  // Team & Members
  http.get("https://api.revolut.com/business/roles", async () => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    return HttpResponse.json(roles, { status: 200 });
  }),
  http.get("https://api.revolut.com/business/members", async () => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    return HttpResponse.json(members, { status: 200 });
  }),
  http.post("https://api.revolut.com/business/members", async ({ request }) => {
    await maybeDelayForTimeout();
    const mode = getMode();
    if (mode === "validation") return errorJson(422, "Validation failed", { errors: [{ field: "email", message: "Invalid" }] });
    const err = maybeErrorForMode();
    if (err) return err;
    const body = (await request.json().catch(() => ({}))) as Record<string, any>;
    const mem = { id: `mem_${Date.now()}`, email: body?.email, name: body?.name ?? null, role_id: body?.role_id ?? null };
    members.unshift(mem);
    return HttpResponse.json(mem, { status: 201 });
  }),
  http.patch("https://api.revolut.com/business/members/:id", async ({ params, request }) => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    const id = params.id as string;
    const body = (await request.json().catch(() => ({}))) as Record<string, any>;
    const idx = members.findIndex((m) => m.id === id);
    if (idx === -1) return HttpResponse.json({ message: "Not found" }, { status: 404 });
    members[idx] = { ...members[idx], ...body };
    return HttpResponse.json(members[idx], { status: 200 });
  }),
  http.delete("https://api.revolut.com/business/members/:id", async ({ params }) => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    const id = params.id as string;
    const idx = members.findIndex((m) => m.id === id);
    if (idx !== -1) members.splice(idx, 1);
    return HttpResponse.text("", { status: 204 });
  }),

  // Schedules
  http.get("https://api.revolut.com/business/schedules", async () => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    return HttpResponse.json(schedules, { status: 200 });
  }),
  http.post("https://api.revolut.com/business/schedules", async ({ request }) => {
    await maybeDelayForTimeout();
    const mode = getMode();
    if (mode === "validation") return errorJson(422, "Validation failed", { errors: [{ field: "payment_id", message: "Required" }] });
    const err = maybeErrorForMode();
    if (err) return err;
    const body = (await request.json().catch(() => ({}))) as Record<string, any>;
    const sch = { id: `sch_${Date.now()}`, payment_id: body?.payment_id, scheduled_for: body?.scheduled_for ?? new Date().toISOString(), recurrence: body?.recurrence ?? null, state: "scheduled" };
    schedules.unshift(sch);
    return HttpResponse.json(sch, { status: 201 });
  }),
  http.patch("https://api.revolut.com/business/schedules/:id", async ({ params, request }) => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    const id = params.id as string;
    const body = (await request.json().catch(() => ({}))) as Record<string, any>;
    const idx = schedules.findIndex((s) => s.id === id);
    if (idx === -1) return HttpResponse.json({ message: "Not found" }, { status: 404 });
    schedules[idx] = { ...schedules[idx], ...body };
    return HttpResponse.json(schedules[idx], { status: 200 });
  }),
  http.delete("https://api.revolut.com/business/schedules/:id", async ({ params }) => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    const id = params.id as string;
    const idx = schedules.findIndex((s) => s.id === id);
    if (idx !== -1) schedules.splice(idx, 1);
    return HttpResponse.text("", { status: 204 });
  }),

  // Transfers (simple echo)
  http.post("https://api.revolut.com/business/transfers", async ({ request }) => {
    await maybeDelayForTimeout();
    const err = maybeErrorForMode();
    if (err) return err;
    const body = (await request.json().catch(() => ({}))) as Record<string, any>;
    const transfer = {
      id: `tr_${Date.now()}`,
      amount: body?.amount || 0,
      currency: body?.currency || "EUR",
      source_account_id: body?.source_account_id || "acc_001",
      target_account_id: body?.target_account_id || "acc_002",
      state: "submitted",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    return HttpResponse.json(transfer, { status: 201 });
  }),
];