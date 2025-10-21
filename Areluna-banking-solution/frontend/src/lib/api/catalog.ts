export type EndpointMeta = {
  service: string;
  resource: string;
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  url: string;
  auth: "none" | "bearer" | "apiKey" | "oauth2";
  params?: string[];
  body?: string; // summary
  response: string; // summary
  hook: string;
  page?: string; // route path
};

export const endpointsCatalog: EndpointMeta[] = [
  {
    service: "backend",
    resource: "health",
    method: "GET",
    url: `${process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:4000"}/health`,
    auth: "none",
    response: "{ message: string } | 'ok'",
    hook: "useBackendHealth",
    page: "/dashboard/backend/health",
  },
  {
    service: "revolut",
    resource: "accounts",
    method: "GET",
    url: `${process.env.NEXT_PUBLIC_REVOLUT_API_BASE ?? "https://api.revolut.com/business"}/accounts`,
    auth: "bearer",
    response: "RevolutAccount[]",
    hook: "useRevolutAccounts",
    page: "/dashboard/revolut/accounts",
  },
  {
    service: "revolut",
    resource: "transactions",
    method: "GET",
    url: `${process.env.NEXT_PUBLIC_REVOLUT_API_BASE ?? "https://api.revolut.com/business"}/transactions`,
    auth: "bearer",
    params: ["account_id", "from", "to", "limit"],
    response: "RevolutTransaction[]",
    hook: "useRevolutTransactions",
    page: "/dashboard/revolut/transactions",
  },
  {
    service: "revolut",
    resource: "payments",
    method: "POST",
    url: `${process.env.NEXT_PUBLIC_REVOLUT_API_BASE ?? "https://api.revolut.com/business"}/payments`,
    auth: "bearer",
    body: "RevolutPaymentCreate",
    response: "RevolutPaymentResponse",
    hook: "useCreateRevolutPayment",
    page: "/dashboard/revolut/payments",
  },
  {
    service: "revolut",
    resource: "transfers",
    method: "POST",
    url: `${process.env.NEXT_PUBLIC_REVOLUT_API_BASE ?? "https://api.revolut.com/business"}/transfers`,
    auth: "bearer",
    body: "RevolutTransfer",
    response: "RevolutTransferResponse",
    hook: "useCreateRevolutTransfer",
    page: "/dashboard/revolut/transferencias",
  },
  {
    service: "revolut",
    resource: "rates",
    method: "GET",
    url: `${process.env.NEXT_PUBLIC_REVOLUT_API_BASE ?? "https://api.revolut.com/business"}/rates/:pair`,
    auth: "bearer",
    params: ["pair"],
    response: "RevolutRate",
    hook: "useRevolutRate",
    page: "/dashboard/revolut/cambio",
  },
];