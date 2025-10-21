"use client";
import { useState } from "react";
import { useTransactionsInfiniteQuery, useTransactionsExporter } from "@/lib/revolut/hooks/transactions";

export function TransactionsSection() {
  const [accountId, setAccountId] = useState<string>("");
  const { data, isLoading, isError, error, fetchNextPage, hasNextPage, isFetchingNextPage } = useTransactionsInfiniteQuery({ account_id: accountId });
  const exporter = useTransactionsExporter();

  const items = data?.pages.flatMap((p) => p.items) ?? [];

  return (
    <section id="transactions" className="space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Transações</h2>
          <p className="text-sm text-muted-foreground">Histórico com filtros, paginação e exportação CSV/JSON.</p>
        </div>
        <div className="flex gap-2">
          <input
            aria-label="Filtrar por conta"
            className="rounded-xl border px-3 py-2"
            placeholder="Account ID"
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
          />
          <button className="rounded-xl border px-3 py-2" onClick={exporter.exportCSV}>
            Exportar CSV
          </button>
          <button className="rounded-xl border px-3 py-2" onClick={exporter.exportJSON}>
            Exportar JSON
          </button>
        </div>
      </header>

      {isLoading && <div className="p-4 text-sm">A carregar transações...</div>}
      {isError && <div className="p-4 text-sm text-red-600">Erro: {(error as any)?.message || "Falha a obter transações"}</div>}

      {!isLoading && !isError && (
        <div className="overflow-x-auto rounded-2xl border bg-white shadow-sm">
          <table className="min-w-full text-sm">
            <thead className="bg-muted/20">
              <tr>
                <th className="px-4 py-3 text-left">ID</th>
                <th className="px-4 py-3 text-left">Data</th>
                <th className="px-4 py-3 text-left">Tipo</th>
                <th className="px-4 py-3 text-left">Estado</th>
                <th className="px-4 py-3 text-left">Montante</th>
                <th className="px-4 py-3 text-left">Moeda</th>
                <th className="px-4 py-3 text-left">Descrição</th>
              </tr>
            </thead>
            <tbody>
              {items.map((t) => (
                <tr key={t.id} className="border-t">
                  <td className="px-4 py-3">{t.id}</td>
                  <td className="px-4 py-3">{new Date(t.created_at).toLocaleString()}</td>
                  <td className="px-4 py-3">{t.type}</td>
                  <td className="px-4 py-3">{t.state}</td>
                  <td className="px-4 py-3">{t.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                  <td className="px-4 py-3">{t.currency}</td>
                  <td className="px-4 py-3">{t.description}</td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr>
                  <td className="px-4 py-6 text-center text-muted-foreground" colSpan={7}>
                    Sem transações para mostrar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          <div className="flex items-center justify-center p-4">
            <button
              className="rounded-xl border px-4 py-2 disabled:opacity-50"
              onClick={() => fetchNextPage()}
              disabled={!hasNextPage || isFetchingNextPage}
            >
              {isFetchingNextPage ? "A carregar..." : hasNextPage ? "Carregar mais" : "Fim"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}