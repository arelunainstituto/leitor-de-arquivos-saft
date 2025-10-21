"use client";
import { useState } from "react";
import { useSchedulesQuery, useCreateSchedule, useUpdateSchedule, useDeleteSchedule } from "@/lib/revolut/hooks/schedules";

export default function RevolutSchedulesPage() {
  const { data: schedules, isLoading } = useSchedulesQuery();
  const createSchedule = useCreateSchedule();
  const updateSchedule = useUpdateSchedule();
  const deleteSchedule = useDeleteSchedule();

  const [paymentId, setPaymentId] = useState("");
  const [when, setWhen] = useState<string>("");
  const [recurrence, setRecurrence] = useState<string>("");

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!paymentId) return alert("Payment ID é obrigatório");
    const iso = when ? new Date(when).toISOString() : new Date(Date.now() + 3600_000).toISOString();
    await createSchedule.mutateAsync({ id: "temp", payment_id: paymentId, scheduled_for: iso, recurrence: recurrence || null, state: "scheduled" } as any);
    setPaymentId("");
    setWhen("");
    setRecurrence("");
  }

  function formatDate(d: string) {
    try { return new Date(d).toLocaleString(); } catch { return d; }
  }

  return (
    <div className="p-6 space-y-4">
      <h2 className="text-lg font-semibold">Revolut / Agendamentos</h2>
      <p className="text-sm text-neutral-700">Criar e gerir agendamentos de pagamentos.</p>

      <section className="rounded-xl border p-4">
        <h3 className="text-base font-medium">Novo agendamento</h3>
        <form className="mt-3 flex flex-col gap-2" onSubmit={onCreate}>
          <input className="border rounded px-2 py-1 text-sm" placeholder="Payment ID (ex: pay_123)" value={paymentId} onChange={e => setPaymentId(e.target.value)} />
          <input className="border rounded px-2 py-1 text-sm" type="datetime-local" value={when} onChange={e => setWhen(e.target.value)} />
          <input className="border rounded px-2 py-1 text-sm" placeholder="Recorrência (opcional)" value={recurrence} onChange={e => setRecurrence(e.target.value)} />
          <button type="submit" className="rounded bg-black text-white text-sm px-3 py-1 disabled:opacity-50" disabled={createSchedule.isPending}>Agendar</button>
        </form>
      </section>

      <section className="rounded-xl border p-4">
        <h3 className="text-base font-medium">Agendamentos</h3>
        {isLoading && <div className="text-sm text-neutral-600">A carregar…</div>}
        <ul className="mt-3 space-y-2">
          {schedules?.map(s => (
            <li key={s.id} className="flex items-center justify-between gap-2 text-sm">
              <div>
                <div>ID: {s.id} • Payment: {s.payment_id}</div>
                <div className="text-neutral-600">Quando: {formatDate(s.scheduled_for)} • Estado: {s.state}</div>
              </div>
              <div className="flex items-center gap-2">
                <button className="rounded border px-2 py-1 text-xs" onClick={() => {
                  const nextDay = new Date(new Date(s.scheduled_for).getTime() + 24*3600_000).toISOString();
                  updateSchedule.mutate({ id: s.id, input: { scheduled_for: nextDay } });
                }}>+1 dia</button>
                <button className="rounded border px-2 py-1 text-xs" onClick={() => deleteSchedule.mutate(s.id)}>Cancelar</button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}