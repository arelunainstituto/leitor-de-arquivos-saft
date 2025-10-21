/* Debug store for request/response inspection, auth/env status and MSW toggles */
import { useSyncExternalStore } from "react";

export type DebugLog = {
  id: string;
  method: string;
  url: string;
  status?: number;
  ok?: boolean;
  attempts?: number;
  durationMs?: number;
  startedAt?: number;
  endedAt?: number;
  requestHeaders?: Record<string, string>;
  responseHeaders?: Record<string, string>;
  requestBody?: unknown;
  responseBody?: unknown;
  error?: { name?: string; message: string; code?: string } | null;
};

type DebugState = {
  mswMode: "success" | "429" | "5xx" | "timeout" | "validation" | "401";
  useMocks: boolean;
  auth: { token?: string; exp?: number; scopes?: string[] };
};

class DebugStoreImpl {
  private logs: DebugLog[] = [];
  private emitter = new EventTarget();
  // Persist a single state object to keep stable identity across snapshots
  private state: DebugState = { mswMode: "success", useMocks: true, auth: {} };

  subscribe(cb: () => void) {
    const handler = () => cb();
    this.emitter.addEventListener("change", handler);
    return () => this.emitter.removeEventListener("change", handler);
  }

  private notify() {
    this.emitter.dispatchEvent(new Event("change"));
  }

  getLogs() {
    return this.logs;
  }

  addLog(log: DebugLog) {
    // redact sensitive fields
    const redacted: DebugLog = {
      ...log,
      requestHeaders: redactHeaders(log.requestHeaders),
      responseHeaders: redactHeaders(log.responseHeaders),
      requestBody: redactBody(log.requestBody),
      responseBody: redactBody(log.responseBody),
    };
    this.logs = [redacted, ...this.logs].slice(0, 200);
    this.notify();
  }

  clearLogs() {
    this.logs = [];
    this.notify();
  }

  setMswMode(mode: DebugState["mswMode"]) {
    this.state.mswMode = mode;
    if (typeof window !== "undefined") {
      (window as any).__MSW_MODE = mode;
    }
    this.notify();
  }

  getMswMode() {
    return this.state.mswMode;
  }

  setUseMocks(use: boolean) {
    this.state.useMocks = use;
    if (typeof window !== "undefined") {
      (window as any).__USE_MSW = use;
      const worker = (window as any).__MSW_WORKER;
      if (worker) {
        if (use) worker.start();
        else worker.stop();
      }
    }
    this.notify();
  }

  getUseMocks() {
    return this.state.useMocks;
  }

  setAuthState(state: DebugState["auth"]) {
    this.state.auth = state;
    this.notify();
  }

  getAuthState() {
    return this.state.auth;
  }

  getState(): DebugState {
    return this.state;
  }
}

function redactHeaders(h?: Record<string, string>) {
  if (!h) return h;
  const clone: Record<string, string> = { ...h };
  for (const k of Object.keys(clone)) {
    if (/authorization/i.test(k)) {
      clone[k] = "***redacted***";
    }
  }
  return clone;
}

function redactBody(body: unknown) {
  if (!body || typeof body !== "object") return body;
  const redactKeys = ["iban", "account_number", "routing_number", "secret", "token"];
  try {
    const cloned = JSON.parse(JSON.stringify(body));
    for (const key of redactKeys) {
      if (key in cloned) cloned[key] = "***masked***";
    }
    return cloned;
  } catch {
    return body;
  }
}

export const DebugStore = new DebugStoreImpl();

// Cache server snapshots to satisfy React's requirement for stability
let serverLogsSnapshot: DebugLog[] | null = null;
let serverStateSnapshot: DebugState | null = null;

export function useDebugLogs() {
  return useSyncExternalStore(
    (cb) => DebugStore.subscribe(cb),
    () => DebugStore.getLogs(),
    () => {
      if (!serverLogsSnapshot) serverLogsSnapshot = DebugStore.getLogs();
      return serverLogsSnapshot;
    }
  );
}

export function useDebugState() {
  return useSyncExternalStore(
    (cb) => DebugStore.subscribe(cb),
    () => DebugStore.getState(),
    () => {
      if (!serverStateSnapshot) {
        serverStateSnapshot = DebugStore.getState();
      }
      return serverStateSnapshot;
    }
  );
}

export function envCheck() {
  const baseUrl = process.env.NEXT_PUBLIC_REVOLUT_API_BASE;
  const env = process.env.NEXT_PUBLIC_REVOLUT_ENV;
  return {
    NEXT_PUBLIC_REVOLUT_API_BASE: !!baseUrl,
    NEXT_PUBLIC_REVOLUT_ENV: !!env,
    // Backend-only vars will show unknown in frontend:
    REVOLUT_CLIENT_ID: false,
    REVOLUT_CLIENT_SECRET: false,
    REVOLUT_CERT_PEM: false,
    REVOLUT_KEY_PEM: false,
    REVOLUT_WEBHOOK_SECRET: false,
  };
}