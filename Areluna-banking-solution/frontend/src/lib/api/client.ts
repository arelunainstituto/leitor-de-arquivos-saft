/*
  Generic API client wrapper with fetch, timeouts, exponential retries, and Zod validation.
  Compatible with Edge runtime.
*/
import { z } from "zod";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface RequestOptions<TBody = unknown> {
  method?: HttpMethod;
  headers?: Record<string, string>;
  query?: Record<string, string | number | boolean | undefined>;
  body?: TBody;
  timeoutMs?: number; // default 10000
  retries?: number; // default 2
  retryDelayMs?: number; // base backoff, default 300
  signal?: AbortSignal;
}

export interface ApiResponse<T> {
  ok: boolean;
  status: number;
  data?: T;
  error?: AppError;
}

export type AppErrorCode =
  | "NETWORK_ERROR"
  | "TIMEOUT"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "SERVER_ERROR"
  | "UNKNOWN";

export interface AppError {
  code: AppErrorCode;
  message: string;
  details?: unknown;
}

export interface ClientConfig {
  baseUrl: string;
  defaultHeaders?: Record<string, string>;
  getAuthToken?: () => Promise<string | null> | string | null;
}

export class ApiClient {
  private baseUrl: string;
  private defaultHeaders: Record<string, string>;
  private getAuthToken?: () => Promise<string | null> | string | null;

  constructor(config: ClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/$/, "");
    this.defaultHeaders = config.defaultHeaders ?? {};
    this.getAuthToken = config.getAuthToken;
  }

  async request<TResponse, TBody = unknown>(
    path: string,
    schema: z.ZodSchema<TResponse>,
    options: RequestOptions<TBody> = {}
  ): Promise<ApiResponse<TResponse>> {
    const method = options.method ?? "GET";
    const controller = new AbortController();
    const signal = options.signal ?? controller.signal;
    const timeoutMs = options.timeoutMs ?? 10000;
    const retries = options.retries ?? 2;
    const retryDelayMs = options.retryDelayMs ?? 300;

    const url = new URL(this.baseUrl + path);
    if (options.query) {
      Object.entries(options.query).forEach(([key, val]) => {
        if (val !== undefined && val !== null) url.searchParams.set(key, String(val));
      });
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...this.defaultHeaders,
      ...(options.headers ?? {}),
    };
    const token = this.getAuthToken ? await this.getAuthToken() : null;
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const body = options.body ? JSON.stringify(options.body) : undefined;

    const attempt = async (): Promise<ApiResponse<TResponse>> => {
      const timeoutId = setTimeout(() => controller.abort("timeout"), timeoutMs);
      try {
        const res = await fetch(url.toString(), {
          method,
          headers,
          body,
          signal,
          cache: "no-store",
        });
        clearTimeout(timeoutId);
        const contentType = res.headers.get("content-type") ?? "";
        let payload: unknown = undefined;
        if (contentType.includes("application/json")) {
          payload = await res.json();
        } else {
          const text = await res.text();
          payload = text ? { message: text } : undefined;
        }
        if (!res.ok) {
          return {
            ok: false,
            status: res.status,
            error: mapHttpError(res.status, payload),
          };
        }
        const parsed = schema.safeParse(payload);
        if (!parsed.success) {
          return {
            ok: false,
            status: res.status,
            error: {
              code: "VALIDATION_ERROR",
              message: "Resposta não corresponde ao schema esperado",
              details: parsed.error.flatten(),
            },
          };
        }
        return { ok: true, status: res.status, data: parsed.data };
      } catch (err: any) {
        clearTimeout(timeoutId);
        if (err?.name === "AbortError") {
          const reason = err?.message === "timeout" ? "TIMEOUT" : "UNKNOWN";
          return { ok: false, status: 0, error: { code: reason as AppErrorCode, message: "Requisição abortada" } };
        }
        return { ok: false, status: 0, error: { code: "NETWORK_ERROR", message: "Falha de rede", details: err } };
      }
    };

    let last: ApiResponse<TResponse> = await attempt();
    let tries = 0;
    while (!last.ok && tries < retries && shouldRetry(last.error)) {
      tries++;
      const delay = retryDelayMs * Math.pow(2, tries - 1);
      await sleep(delay);
      controller.abort();
      // new controller per retry
      const newController = new AbortController();
      options.signal = newController.signal;
      last = await attempt();
    }
    return last;
  }
}

export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function shouldRetry(err?: AppError | undefined) {
  if (!err) return false;
  return ["NETWORK_ERROR", "TIMEOUT", "SERVER_ERROR"].includes(err.code);
}

export function mapHttpError(status: number, details?: unknown): AppError {
  switch (status) {
    case 401:
      return { code: "UNAUTHORIZED", message: "Não autorizado", details };
    case 403:
      return { code: "FORBIDDEN", message: "Proibido", details };
    case 404:
      return { code: "NOT_FOUND", message: "Não encontrado", details };
    case 422:
      return { code: "VALIDATION_ERROR", message: "Erro de validação", details };
    case 500:
    case 502:
    case 503:
    case 504:
      return { code: "SERVER_ERROR", message: "Erro no servidor", details };
    default:
      return { code: "UNKNOWN", message: "Erro desconhecido", details };
  }
}