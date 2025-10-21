"use client";
import { useEffect, useMemo, useState } from "react";
import { AccountsSection } from "@/components/revolut/AccountsSection";
import { TransactionsSection } from "@/components/revolut/TransactionsSection";
import { PaymentsSection } from "@/components/revolut/PaymentsSection";
import { useDebugLogs, useDebugState, DebugStore, envCheck } from "@/lib/debug/store";

export default function RevolutSpaPage() {
  // Hydration gate to avoid mismatches
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const debug = useDebugState();
  const logs = useDebugLogs();
  const envStatus = useMemo(() => envCheck(), []);
  const ENV = process.env.NEXT_PUBLIC_REVOLUT_ENV ?? "sandbox";

  return (
    <div className="min-h-screen">
      {/* AppBar */}
      <header className="sticky top-0 z-30 border-b bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold">Revolut Business • SPA</h1>
            <span className="rounded-full bg-neutral-100 px-2 py-1 text-xs text-neutral-700">ENV: {ENV}</span>
            <span className="rounded-full bg-neutral-100 px-2 py-1 text-xs text-neutral-700">MSW: {debug.useMocks ? debug.mswMode : "off"}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              className="rounded-xl border px-3 py-1 text-sm"
              onClick={() => alert("Ligação real via backend proxy é necessária para Produção.")}
            >
              Conectar
            </button>
          </div>
        </div>
        <nav className="mx-auto max-w-6xl px-4 pb-3">
          <ul className="flex flex-wrap gap-2">
            <li><a className="text-sm underline" href="/dashboard/revolut/accounts">Contas</a></li>
            <li><a className="text-sm underline" href="/dashboard/revolut/transactions">Transações</a></li>
            <li><a className="text-sm underline" href="/revolut">SPA</a></li>
            <li><a className="text-sm underline" href="/dev/api-explorer">API Explorer</a></li>
          </ul>
          <div className="text-xs text-neutral-600">Env: base={String(envStatus.NEXT_PUBLIC_REVOLUT_API_BASE)} • env={String(envStatus.NEXT_PUBLIC_REVOLUT_ENV)}</div>
        </nav>
      </header>

      {/* Body */}
      <main className="mx-auto max-w-6xl px-4 py-6 space-y-6">
        {/* Debug toggles */}
        <section className="rounded-lg border p-3">
          <div className="flex items-center gap-2">
            <span className="text-sm">MSW Mode:</span>
            {(["success","validation","401","429","5xx","timeout"] as const).map(m => (
              <button
                key={m}
                className={`px-2 py-1 border rounded text-xs ${debug.mswMode===m?"bg-neutral-100":""}`}
                onClick={() => DebugStore.setMswMode(m)}
              >
                {m}
              </button>
            ))}
            <span className="ml-4 text-sm">Mocks:</span>
            <button
              className={`px-2 py-1 border rounded text-xs ${debug.useMocks?"bg-neutral-100":""}`}
              onClick={() => DebugStore.setUseMocks(!debug.useMocks)}
            >
              {debug.useMocks?"on":"off"}
            </button>
          </div>
        </section>

        {/* Sections */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-lg border p-4">
            <h2 className="text-lg font-medium">Contas</h2>
            <AccountsSection />
          </div>
          <div className="rounded-lg border p-4">
            <h2 className="text-lg font-medium">Transações</h2>
            <TransactionsSection />
          </div>
          <div className="rounded-lg border p-4 md:col-span-2">
            <h2 className="text-lg font-medium">Pagamentos</h2>
            <PaymentsSection />
          </div>
        </section>

        {/* Logs */}
        <section className="rounded-lg border">
          <details>
            <summary className="p-2 cursor-pointer">Logs ({logs.length})</summary>
            <div className="p-2">
              <pre className="text-xs whitespace-pre-wrap break-words">{JSON.stringify(logs, null, 2)}</pre>
            </div>
          </details>
        </section>
      </main>
    </div>
  );
}