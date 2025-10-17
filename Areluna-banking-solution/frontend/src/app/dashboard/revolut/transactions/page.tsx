"use client";
import { useEffect, useState } from "react";
import { useState as useReactState } from "react";
import { useRevolutTransactions } from "@/hooks/revolut/useTransactionsQuery";

export default function RevolutTransactionsPage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [accountId, setAccountId] = useReactState<string>("");
  const { data, isLoading, isError, refetch } = useRevolutTransactions({ account_id: accountId || undefined });

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-xl font-semibold">Revolut / Transações</h1>
      <div className="flex gap-2 items-end">
        <div className="flex flex-col">
          <label htmlFor="accountId" className="text-sm">Account ID</label>
          <input
            id="accountId"
            className="rounded px-2 py-1 border border-default bg-surface-1 focus:outline-none focus-visible:focus-ring"
            value={accountId}
            onChange={(e) => setAccountId(e.target.value)}
            placeholder="acc_001"
          />
        </div>
        <button
          className="px-2 py-1 rounded border border-default bg-surface-2 hover:bg-surface-1 focus:outline-none focus-visible:focus-ring"
          onClick={() => refetch()}
          aria-label="Filtrar"
        >
          Filtrar
        </button>
      </div>

      <div className="rounded-lg border border-default bg-surface-1">
        {!mounted && <p className="p-4">Carregando...</p>}
        {mounted && isLoading && <p className="p-4">Carregando...</p>}
        {mounted && isError && <p className="p-4 text-red-600">Erro ao carregar transações.</p>}
        {mounted && data && (
          <table className="w-full text-sm">
            <thead className="bg-surface-2">
              <tr>
                <th className="text-left p-2">ID</th>
                <th className="text-left p-2">Tipo</th>
                <th className="text-left p-2">Estado</th>
                <th className="text-left p-2">Valor</th>
                <th className="text-left p-2">Descrição</th>
                <th className="text-left p-2">Data</th>
              </tr>
            </thead>
            <tbody>
              {data.map((tx) => (
                <tr key={tx.id} className="border-t border-default">
                  <td className="p-2 font-mono">{tx.id}</td>
                  <td className="p-2">{tx.type}</td>
                  <td className="p-2">{tx.state ?? "-"}</td>
                  <td className="p-2">{tx.amount} {tx.currency}</td>
                  <td className="p-2">{tx.description ?? "-"}</td>
                  <td className="p-2">{new Date(tx.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}