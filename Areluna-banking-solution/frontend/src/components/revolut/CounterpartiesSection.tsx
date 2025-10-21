"use client";
import { useState, useMemo } from "react";
import { useCounterpartiesQuery, useCreateCounterparty, useUpdateCounterparty, useDeleteCounterparty } from "@/lib/revolut/hooks/counterparties";
import type { Counterparty } from "@/lib/revolut/schemas";

export function CounterpartiesSection() {
  const { data, isLoading, isError } = useCounterpartiesQuery();
  const createMut = useCreateCounterparty();
  const updateMut = useUpdateCounterparty();
  const deleteMut = useDeleteCounterparty();

  const [search, setSearch] = useState("");
  const [form, setForm] = useState<Partial<Counterparty>>({ name: "", type: "business" as any, email: "" });

  const filtered = useMemo(() => {
    const list = data || [];
    if (!search) return list;
    const q = search.toLowerCase();
    return list.filter((c) => c.name.toLowerCase().includes(q) || (c.email || "").toLowerCase().includes(q));
  }, [data, search]);

  function onCreate(e: React.FormEvent) {
    e.preventDefault();
    const payload: Counterparty = {
      id: "temp",
      name: form.name || "Nova Entidade",
      type: (form.type as any) || "business",
      email: form.email || null,
      phone: form.phone || null,
      bank_details: form.bank_details || {},
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    createMut.mutate(payload, {
      onSuccess: () => setForm({ name: "", type: "business" as any, email: "" }),
    });
  }

  function onEdit(id: string, patch: Partial<Counterparty>) {
    updateMut.mutate({ id, input: patch });
  }

  function onDelete(id: string) {
    if (!confirm("Eliminar counterparty?")) return;
    deleteMut.mutate(id);
  }

  return (
    <div className="rounded-2xl border bg-white p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Counterparties</h2>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-xl border px-3 py-1 text-sm"
          placeholder="Pesquisar por nome ou email"
        />
      </div>
      <div className="mt-4 grid gap-3">
        {isLoading && <div className="text-sm text-neutral-600">A carregar…</div>}
        {isError && <div className="text-sm text-red-600">Erro ao carregar counterparties.</div>}
        {filtered?.map((c) => (
          <div key={c.id} className="flex items-start justify-between rounded-xl border p-3">
            <div>
              <div className="font-medium">{c.name}</div>
              <div className="text-xs text-neutral-600">{c.email || "sem email"}</div>
              <div className="mt-1 text-xs text-neutral-600">Tipo: {c.type}</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                className="rounded-xl border px-3 py-1 text-xs"
                onClick={() => onEdit(c.id, { name: prompt("Novo nome", c.name || "") || c.name })}
              >Editar</button>
              <button className="rounded-xl border px-3 py-1 text-xs" onClick={() => onDelete(c.id)}>Eliminar</button>
            </div>
          </div>
        ))}
        {filtered?.length === 0 && !isLoading && (
          <div className="rounded-xl border p-3 text-sm text-neutral-600">Sem resultados.</div>
        )}
      </div>

      <form onSubmit={onCreate} className="mt-6 rounded-xl border p-3">
        <div className="mb-2 font-medium">Criar counterparty</div>
        <div className="grid grid-cols-3 gap-2">
          <input className="rounded border px-2 py-1 text-sm" placeholder="Nome" value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="rounded border px-2 py-1 text-sm" placeholder="Email" value={form.email || ""} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <select className="rounded border px-2 py-1 text-sm" value={(form.type as any) || "business"} onChange={(e) => setForm({ ...form, type: e.target.value as any })}>
            <option value="business">business</option>
            <option value="individual">individual</option>
          </select>
        </div>
        <div className="mt-2">
          <button type="submit" className="rounded-xl border px-3 py-1 text-sm">Criar</button>
        </div>
      </form>
    </div>
  );
}