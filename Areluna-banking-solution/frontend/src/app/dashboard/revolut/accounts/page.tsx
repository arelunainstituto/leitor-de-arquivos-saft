"use client";
import { useEffect, useState } from "react";
import { useRevolutAccounts } from "@/hooks/revolut/useAccountsQuery";
import { exportToCSV, exportToJSON } from "@/lib/utils/export";

export default function RevolutAccountsPage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const { data, isLoading, isError } = useRevolutAccounts();

  const handleExportCSV = () => {
    if (!data) return;
    exportToCSV(
      data,
      [
        { key: "id", label: "ID" },
        { key: "name", label: "Nome" },
        { key: "currency", label: "Moeda" },
        { key: "balance", label: "Saldo" },
        { key: "iban", label: "IBAN" },
        { key: "type", label: "Tipo" },
      ],
      { filename: "revolut_accounts.csv" }
    );
  };

  const handleExportJSON = () => {
    exportToJSON(data ?? [], { filename: "revolut_accounts.json" });
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Revolut / Contas</h1>
        <div className="flex gap-2">
          <button
            className="px-2 py-1 text-sm border rounded"
            onClick={handleExportCSV}
            aria-label="Exportar CSV"
          >
            Exportar CSV
          </button>
          <button
            className="px-2 py-1 text-sm border rounded"
            onClick={handleExportJSON}
            aria-label="Exportar JSON"
          >
            Exportar JSON
          </button>
        </div>
      </div>
      <div className="rounded-lg border">
        {!mounted && <p className="p-4">Carregando...</p>}
        {mounted && isLoading && <p className="p-4">Carregando...</p>}
        {mounted && isError && (
          <div className="p-4">
            <p className="text-red-600">Falha ao carregar contas.</p>
            <p className="text-sm text-neutral-600">Verifique as credenciais ou use os mocks (MSW).</p>
          </div>
        )}
        {mounted && data && (
          <table className="w-full text-sm">
            <thead className="bg-neutral-100">
              <tr>
                <th className="text-left p-2">ID</th>
                <th className="text-left p-2">Nome</th>
                <th className="text-left p-2">Moeda</th>
                <th className="text-left p-2">Saldo</th>
                <th className="text-left p-2">IBAN</th>
                <th className="text-left p-2">Tipo</th>
              </tr>
            </thead>
            <tbody>
              {data.map((acc) => (
                <tr key={acc.id} className="border-t">
                  <td className="p-2 font-mono">{acc.id}</td>
                  <td className="p-2">{acc.name}</td>
                  <td className="p-2">{acc.currency}</td>
                  <td className="p-2">{acc.balance.toLocaleString(undefined, { style: "currency", currency: acc.currency })}</td>
                  <td className="p-2">{acc.iban ?? "-"}</td>
                  <td className="p-2">{acc.type ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {mounted && !isLoading && !data && (
          <div className="p-4">
            <p>Nenhuma conta encontrada.</p>
            <p className="text-sm text-neutral-600">Configure NEXT_PUBLIC_REVOLUT_API_BASE e token, ou use MSW.</p>
          </div>
        )}
      </div>
    </div>
  );
}