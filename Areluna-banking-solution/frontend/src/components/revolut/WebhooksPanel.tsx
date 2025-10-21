"use client";
import { useState } from "react";
import { useWebhooksQuery, useRegisterWebhook, useDeleteWebhook, useWebhookFeed } from "@/lib/revolut/hooks/webhooks";

export function WebhooksPanel() {
  const { data: webhooks, isLoading, isError } = useWebhooksQuery();
  const register = useRegisterWebhook();
  const del = useDeleteWebhook();
  const { data: feed } = useWebhookFeed();

  const [url, setUrl] = useState<string>("http://localhost:3001/api/webhooks/revolut");
  const [secret, setSecret] = useState<string>("whsec_test");

  async function simulateEvent() {
    await fetch("/api/webhooks/revolut", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "payment.created", payload: { id: `pay_${Date.now()}`, amount: 123, currency: "EUR" } }),
    });
  }

  return (
    <div className="rounded-2xl border bg-white p-4">
      <h2 className="text-xl font-semibold">Webhooks</h2>
      {isLoading && <div className="mt-2 text-sm text-neutral-600">A carregar…</div>}
      {isError && <div className="mt-2 text-sm text-red-600">Erro ao carregar webhooks.</div>}

      <div className="mt-3">
        <div className="mb-1 font-medium">Registar webhook</div>
        <div className="flex items-center gap-2">
          <input className="grow rounded border px-2 py-1 text-sm" value={url} onChange={(e) => setUrl(e.target.value)} />
          <input className="rounded border px-2 py-1 text-sm" value={secret} onChange={(e) => setSecret(e.target.value)} />
          <button className="rounded-xl border px-3 py-1 text-sm" onClick={() => register.mutate({ id: `wh_${Date.now()}`, url, secret })}>Registar</button>
        </div>
      </div>

      <div className="mt-3 grid gap-2">
        {webhooks?.map((wh) => (
          <div key={wh.id} className="flex items-center justify-between rounded-xl border p-2 text-sm">
            <div>
              <div className="font-medium">{wh.url}</div>
              <div className="text-xs text-neutral-600">ID {wh.id}</div>
            </div>
            <button className="rounded-xl border px-3 py-1 text-xs" onClick={() => del.mutate(wh.id)}>Remover</button>
          </div>
        ))}
        {(!webhooks || webhooks.length === 0) && !isLoading && <div className="rounded-xl border p-3 text-sm text-neutral-600">Sem webhooks registados.</div>}
      </div>

      <div className="mt-4 rounded-xl border p-3">
        <div className="mb-2 flex items-center justify-between">
          <div className="font-medium">Feed de eventos</div>
          <button className="rounded-xl border px-3 py-1 text-xs" onClick={simulateEvent}>Simular evento</button>
        </div>
        <div className="grid gap-2">
          {feed?.map((ev: any) => (
            <div key={ev.id} className="rounded-xl border p-2 text-xs">
              <div className="font-medium">{ev.type}</div>
              <div className="text-neutral-600">{ev.created_at}</div>
              <pre className="mt-1 overflow-auto rounded bg-neutral-50 p-2">{JSON.stringify(ev.payload, null, 2)}</pre>
            </div>
          ))}
          {(!feed || feed.length === 0) && <div className="rounded-xl border p-3 text-sm text-neutral-600">Sem eventos.</div>}
        </div>
      </div>
    </div>
  );
}