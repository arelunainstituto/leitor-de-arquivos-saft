"use client";
import { useState, useMemo } from "react";
import { useAccountsQuery } from "@/lib/revolut/hooks/accounts";

export function AccountsSection() {
  const { data, isLoading, isError, error } = useAccountsQuery();
  const [currencyFilter, setCurrencyFilter] = useState<string>("ALL");
  const [search, setSearch] = useState<string>("");

  const accounts = useMemo(() => {
    const list = data || [];
    let filtered = list;
    if (currencyFilter !== "ALL") filtered = filtered.filter((a) => a.currency === currencyFilter);
    if (search) filtered = filtered.filter((a) => (a.name || "").toLowerCase().includes(search.toLowerCase()) || a.id.includes(search));
    return filtered.sort((a, b) => (b.balance ?? 0) - (a.balance ?? 0));
  }, [data, currencyFilter, search]);

  return (
    <section id="accounts" className="space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Contas & Saldos</h2>
          <p className="text-sm text-muted-foreground">Liste por moeda, saldo e IBAN. Copie dados bancários com um clique.</p>
        </div>
        <div className="flex gap-2">
          <input
            aria-label="Pesquisar conta"
            className="rounded-xl border px-3 py-2"
            placeholder="Pesquisar..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            aria-label="Filtrar por moeda"
            className="rounded-xl border px-3 py-2"
            value={currencyFilter}
            onChange={(e) => setCurrencyFilter(e.target.value)}
          >
            <option value="ALL">Todas</option>
            <option value="EUR">EUR</option>
            <option value="USD">USD</option>
            <option value="GBP">GBP</option>
          </select>
        </div>
      </header>

      {isLoading && <div className="p-4 text-sm">A carregar contas...</div>}
      {isError && <div className="p-4 text-sm text-red-600">Erro: {(error as any)?.message || "Falha a obter contas"}</div>}

      {!isLoading && !isError && (
        <div className="overflow-x-auto rounded-2xl border bg-white shadow-sm">
          <table className="min-w-full text-sm">
            <thead className="bg-muted/20">
              <tr>
                <th className="px-4 py-3 text-left">Nome</th>
                <th className="px-4 py-3 text-left">Moeda</th>
                <th className="px-4 py-3 text-left">Saldo</th>
                <th className="px-4 py-3 text-left">IBAN</th>
                <th className="px-4 py-3 text-left">Ações</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((a) => (
                <tr key={a.id} className="border-t">
                  <td className="px-4 py-3">{a.name || a.id}</td>
                  <td className="px-4 py-3">{a.currency}</td>
                  <td className="px-4 py-3">{(a.balance ?? 0).toLocaleString(undefined, { style: "currency", currency: a.currency })}</td>
                  <td className="px-4 py-3 font-mono text-xs">{a.iban || "—"}</td>
                  <td className="px-4 py-3">
                    <button
                      className="rounded-xl border px-3 py-1 hover:bg-muted"
                      onClick={() => {
                        if (a.iban) {
                          navigator.clipboard.writeText(a.iban);
                        }
                      }}
                    >
                      Copiar IBAN
                    </button>
                  </td>
                </tr>
              ))}
              {accounts.length === 0 && (
                <tr>
                  <td className="px-4 py-6 text-center text-muted-foreground" colSpan={5}>
                    Sem contas para mostrar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}