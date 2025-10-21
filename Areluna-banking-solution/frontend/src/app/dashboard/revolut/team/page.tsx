"use client";
import { useState } from "react";
import { useRolesQuery, useMembersQuery, useCreateMember, useUpdateMember, useDeleteMember } from "@/lib/revolut/hooks/team";

export default function RevolutTeamPage() {
  const { data: roles, isLoading: rolesLoading } = useRolesQuery();
  const { data: members, isLoading: membersLoading } = useMembersQuery();
  const createMember = useCreateMember();
  const updateMember = useUpdateMember();
  const deleteMember = useDeleteMember();

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [roleId, setRoleId] = useState<string | null>(null);

  const roleName = (id?: string | null) => roles?.find(r => r.id === id)?.name || "—";

  async function onAddMember(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return alert("Email é obrigatório");
    await createMember.mutateAsync({ id: "temp", email, name: name || null, role_id: roleId || null } as any);
    setEmail("");
    setName("");
    setRoleId(null);
  }

  return (
    <div className="p-6 space-y-4">
      <h2 className="text-lg font-semibold">Revolut / Times</h2>
      <p className="text-sm text-neutral-700">Gerir membros, papéis e permissões.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Roles panel */}
        <section className="rounded-xl border p-4">
          <h3 className="text-base font-medium">Papéis</h3>
          {rolesLoading && <div className="text-sm text-neutral-600">A carregar…</div>}
          {!rolesLoading && (!roles || roles.length === 0) && (
            <div className="text-sm text-neutral-600">Sem papéis disponíveis.</div>
          )}
          <ul className="mt-2 space-y-1">
            {roles?.map(r => (
              <li key={r.id} className="text-sm">{r.name}</li>
            ))}
          </ul>
        </section>

        {/* Members panel */}
        <section className="rounded-xl border p-4">
          <h3 className="text-base font-medium">Membros</h3>
          {membersLoading && <div className="text-sm text-neutral-600">A carregar…</div>}

          {/* Add form */}
          <form className="mt-3 flex flex-col gap-2" onSubmit={onAddMember}>
            <input className="border rounded px-2 py-1 text-sm" placeholder="email@empresa.com" value={email} onChange={e => setEmail(e.target.value)} />
            <input className="border rounded px-2 py-1 text-sm" placeholder="Nome (opcional)" value={name} onChange={e => setName(e.target.value)} />
            <select className="border rounded px-2 py-1 text-sm" value={roleId || ""} onChange={e => setRoleId(e.target.value || null)}>
              <option value="">Sem papel</option>
              {roles?.map(r => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
            <button type="submit" className="rounded bg-black text-white text-sm px-3 py-1 disabled:opacity-50" disabled={createMember.isPending}>Adicionar</button>
          </form>

          {/* List */}
          <ul className="mt-4 space-y-2">
            {members?.map(m => (
              <li key={m.id} className="flex items-center justify-between gap-2 text-sm">
                <div>
                  <div>{m.email}</div>
                  <div className="text-neutral-600">{m.name || "—"} • Papel: {roleName(m.role_id)}</div>
                </div>
                <div className="flex items-center gap-2">
                  <select className="border rounded px-2 py-1 text-xs" value={m.role_id || ""} onChange={(e) => updateMember.mutate({ id: m.id, input: { role_id: e.target.value || null } })}>
                    <option value="">Sem papel</option>
                    {roles?.map(r => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                  <button className="rounded border px-2 py-1 text-xs" onClick={() => deleteMember.mutate(m.id)}>Remover</button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}