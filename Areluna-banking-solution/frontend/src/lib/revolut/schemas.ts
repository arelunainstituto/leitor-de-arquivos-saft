import { z } from "zod";

// Common types
export const CurrencyCode = z.string().min(3).max(3);
export const UUID = z.string().min(6);
// Use generic ISO 8601 string (avoid z.string().datetime() to keep compatibility across Zod versions)
export const ISODate = z.string();

export const AppErrorSchema = z.object({
  name: z.string().default("AppError"),
  message: z.string(),
  status: z.number().optional(),
  code: z.string().optional(),
  details: z.any().optional(),
  requestId: z.string().optional(),
});
export type AppError = z.infer<typeof AppErrorSchema>;

// Accounts & Balances
export const AccountSchema = z.object({
  id: z.string(),
  name: z.string().optional(),
  currency: CurrencyCode,
  balance: z.number().optional(),
  iban: z.string().nullable().optional(),
  type: z.string().optional(),
  created_at: ISODate.optional(),
});
export type Account = z.infer<typeof AccountSchema>;

export const BalanceSchema = z.object({
  account_id: z.string(),
  available: z.number(),
  pending: z.number().default(0),
  currency: CurrencyCode,
  updated_at: ISODate.optional(),
});
export type Balance = z.infer<typeof BalanceSchema>;

// Transactions
export const TransactionSchema = z.object({
  id: z.string(),
  created_at: ISODate,
  completed_at: ISODate.nullable().optional(),
  type: z.string(),
  state: z.enum(["pending", "completed", "failed", "cancelled"]).optional(),
  amount: z.number(),
  currency: CurrencyCode,
  description: z.string().nullable().optional(),
  merchant: z
    .object({
      name: z.string().nullable().optional(),
    })
    .optional(),
  account_id: z.string().optional(),
});
export type Transaction = z.infer<typeof TransactionSchema>;

export const TransactionsPageSchema = z.object({
  items: z.array(TransactionSchema),
  next_cursor: z.string().nullable().optional(),
});
export type TransactionsPage = z.infer<typeof TransactionsPageSchema>;

// Counterparties
export const BankDetailsSchema = z.object({
  iban: z.string().nullable().optional(),
  bic: z.string().nullable().optional(),
  account_number: z.string().nullable().optional(),
  sort_code: z.string().nullable().optional(),
  routing_number: z.string().nullable().optional(),
});

export const CounterpartySchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum(["business", "individual"]).default("business"),
  email: z.string().email().nullable().optional(),
  phone: z.string().nullable().optional(),
  bank_details: BankDetailsSchema.optional(),
  created_at: ISODate.optional(),
  updated_at: ISODate.optional(),
});
export type Counterparty = z.infer<typeof CounterpartySchema>;

// Payments
export const PaymentState = z.enum([
  "draft",
  "created",
  "pending",
  "approved",
  "submitted",
  "cancelled",
  "completed",
]);

export const PaymentSchema = z.object({
  id: z.string(),
  request_id: z.string().nullable().optional(),
  amount: z.number(),
  currency: CurrencyCode,
  source_account_id: z.string(),
  target_account_id: z.string().nullable().optional(),
  counterparty_id: z.string().nullable().optional(),
  reference: z.string().nullable().optional(),
  state: PaymentState,
  created_at: ISODate.optional(),
  updated_at: ISODate.optional(),
});
export type Payment = z.infer<typeof PaymentSchema>;

export const CreatePaymentInputSchema = z.object({
  request_id: z.string().optional(),
  amount: z.number(),
  currency: CurrencyCode,
  source_account_id: z.string(),
  target_account_id: z.string().optional(),
  counterparty_id: z.string().optional(),
  reference: z.string().nullable().optional(),
});
export type CreatePaymentInput = z.infer<typeof CreatePaymentInputSchema>;

// Cards
export const CardStatus = z.enum(["active", "paused", "cancelled"]);
export const CardType = z.enum(["virtual", "physical"]);
export const CardLimitsSchema = z.object({
  daily: z.number().nullable().optional(),
  monthly: z.number().nullable().optional(),
  per_transaction: z.number().nullable().optional(),
});

export const CardSchema = z.object({
  id: z.string(),
  type: CardType,
  status: CardStatus,
  currency: CurrencyCode.optional(),
  last4: z.string().length(4).nullable().optional(),
  holder: z.string().nullable().optional(),
  limits: CardLimitsSchema.optional(),
  created_at: ISODate.optional(),
});
export type Card = z.infer<typeof CardSchema>;

// FX
export const RateSchema = z.object({
  pair: z.string(),
  rate: z.number(),
  timestamp: ISODate,
});
export type Rate = z.infer<typeof RateSchema>;

export const ExchangeQuoteInputSchema = z.object({
  from_account_id: z.string(),
  to_account_id: z.string(),
  from_amount: z.number().positive(),
  from_currency: CurrencyCode,
  to_currency: CurrencyCode,
});
export type ExchangeQuoteInput = z.infer<typeof ExchangeQuoteInputSchema>;

export const ExchangeQuoteSchema = z.object({
  quote_id: z.string(),
  rate: z.number(),
  fees: z.number().default(0),
  expires_at: ISODate,
  estimated_to_amount: z.number(),
});
export type ExchangeQuote = z.infer<typeof ExchangeQuoteSchema>;

export const ExchangeExecuteInputSchema = z.object({
  quote_id: z.string(),
  confirm: z.boolean().default(true),
});
export type ExchangeExecuteInput = z.infer<typeof ExchangeExecuteInputSchema>;

export const ExchangeExecuteResultSchema = z.object({
  conversion_id: z.string(),
  status: z.enum(["submitted", "completed", "failed"]).default("submitted"),
});
export type ExchangeExecuteResult = z.infer<typeof ExchangeExecuteResultSchema>;

// Webhooks
export const WebhookConfigSchema = z.object({
  id: z.string(),
  url: z.string().url(),
  secret: z.string().optional(),
  created_at: ISODate.optional(),
});
export type WebhookConfig = z.infer<typeof WebhookConfigSchema>;

export const WebhookEventSchema = z.object({
  id: z.string(),
  type: z.string(),
  created_at: ISODate,
  payload: z.record(z.string(), z.any()),
});
export type WebhookEvent = z.infer<typeof WebhookEventSchema>;

// Team & Permissions
export const RoleSchema = z.object({ id: z.string(), name: z.string() });
export const MemberSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  name: z.string().nullable().optional(),
  role_id: z.string().nullable().optional(),
});
export type Member = z.infer<typeof MemberSchema>;

// Schedules
export const ScheduledPaymentSchema = z.object({
  id: z.string(),
  payment_id: z.string(),
  scheduled_for: ISODate,
  recurrence: z.string().nullable().optional(),
  state: z.enum(["scheduled", "sent", "cancelled"]).default("scheduled"),
});
export type ScheduledPayment = z.infer<typeof ScheduledPaymentSchema>;

// Helper: SafeParse
export function safeParse<T>(schema: z.ZodType<T>, data: unknown) {
  const result = schema.safeParse(data);
  if (!result.success) {
    const err: AppError = {
      name: "ValidationError",
      message: "Falha na validação do schema",
      details: result.error.flatten(),
    };
    throw err;
  }
  return result.data;
}