"use client";
import { useState } from "react";
import { useRatesQuery, useExchangeQuote, useExchangeExecute } from "@/lib/revolut/hooks/fx";

export function FXSection() {
  const { data: rates, isLoading, isError } = useRatesQuery();
  const quoteMut = useExchangeQuote();
  const execMut = useExchangeExecute();

  const [fromAmount, setFromAmount] = useState<number>(100);
  const [fromCurrency, setFromCurrency] = useState<string>("EUR");
  const [toCurrency, setToCurrency] = useState<string>("USD");
  const [fromAccountId, setFromAccountId] = useState<string>("acc_001");
  const [toAccountId, setToAccountId] = useState<string>("acc_002");

  return (
    <div className="rounded-2xl border bg-white p-4">
      <h2 className="text-xl font-semibold">FX</h2>
      {isLoading && <div className="mt-2 text-sm text-neutral-600">A carregar taxas…</div>}
      {isError && <div className="mt-2 text-sm text-red-600">Erro ao carregar taxas.</div>}
      <div className="mt-3 grid gap-2">
        {rates?.map((r) => (
          <div key={r.pair} className="flex items-center justify-between rounded-xl border p-2 text-sm">
            <span>{r.pair}</span>
            <span className="font-mono">{r.rate}</span>
          </div>
        ))}
        {!rates?.length && !isLoading && <div className="rounded-xl border p-3 text-sm text-neutral-600">Sem taxas.</div>}
      </div>

      <div className="mt-4 rounded-xl border p-3">
        <div className="mb-2 font-medium">Cotação e conversão</div>
        <div className="grid grid-cols-5 gap-2">
          <input className="rounded border px-2 py-1 text-sm" type="number" value={fromAmount} onChange={(e) => setFromAmount(Number(e.target.value))} />
          <input className="rounded border px-2 py-1 text-sm" value={fromCurrency} onChange={(e) => setFromCurrency(e.target.value)} />
          <input className="rounded border px-2 py-1 text-sm" value={toCurrency} onChange={(e) => setToCurrency(e.target.value)} />
          <input className="rounded border px-2 py-1 text-sm" value={fromAccountId} onChange={(e) => setFromAccountId(e.target.value)} />
          <input className="rounded border px-2 py-1 text-sm" value={toAccountId} onChange={(e) => setToAccountId(e.target.value)} />
        </div>
        <div className="mt-2 flex items-center gap-2">
          <button
            className="rounded-xl border px-3 py-1 text-sm"
            onClick={() => quoteMut.mutate({ from_account_id: fromAccountId, to_account_id: toAccountId, from_amount: fromAmount, from_currency: fromCurrency as any, to_currency: toCurrency as any })}
          >Quotar</button>
          {quoteMut.data && (
            <>
              <span className="text-xs text-neutral-600">Taxa: {quoteMut.data.rate} • Estimado: {quoteMut.data.estimated_to_amount}</span>
              <button className="rounded-xl border px-3 py-1 text-sm" onClick={() => execMut.mutate({ quote_id: quoteMut.data!.quote_id, confirm: true })}>Converter</button>
            </>
          )}
          {execMut.data && <span className="text-xs text-green-700">Conversão {execMut.data.conversion_id} • {execMut.data.status}</span>}
        </div>
      </div>
    </div>
  );
}