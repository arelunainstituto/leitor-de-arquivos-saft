"use client";
import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreatePaymentDraft, useApprovePayment } from "@/lib/revolut/hooks/payments";
import type { Payment } from "@/lib/revolut/schemas";

const FormSchema = z.object({
  request_id: z.string().optional(),
  amount: z.coerce.number().positive(),
  currency: z.string().min(3).max(3),
  source_account_id: z.string().min(1),
  target_account_id: z.string().optional(),
  counterparty_id: z.string().optional(),
  reference: z.string().optional(),
});

type FormValues = z.infer<typeof FormSchema>;

export function PaymentsSection() {
  const form = useForm<FormValues>({ resolver: zodResolver(FormSchema) as any, defaultValues: { currency: "EUR" } });
  const { mutateAsync: createDraft, data: draft, isPending } = useCreatePaymentDraft();
  const { mutateAsync: approve, isPending: approving } = useApprovePayment();
  const [createdDraft, setCreatedDraft] = React.useState<Payment | null>(null);

  const shownDraft = draft ?? createdDraft ?? null;

  return (
    <section id="payments" className="space-y-4">
      <header>
        <h2 className="text-xl font-semibold">Pagamentos / Drafts / Aprovação</h2>
        <p className="text-sm text-muted-foreground">Crie pagamento, salve como draft e aprove/envie. Atualizações optimistas.</p>
      </header>

      <form
        className="grid grid-cols-1 gap-3 rounded-2xl border p-4 shadow-sm md:grid-cols-2"
        onSubmit={form.handleSubmit(async (values) => {
          // Debug: log submission and result to help diagnose e2e flakiness
          console.groupCollapsed("[Payments] submit draft");
          console.log("values", values);
          try {
            const d = await createDraft(values as any);
            console.log("draft result", d);
            // Ensure UI reflects the created draft even if mutation.data is not immediately available
            if (d) setCreatedDraft(d as Payment);
          } catch (e) {
            console.error("draft error", e);
          } finally {
            console.groupEnd();
          }
        })}
      >
        <div className="flex flex-col gap-1">
          <label className="text-sm" htmlFor="amount">Montante</label>
          <input id="amount" type="number" step="0.01" className="rounded-xl border px-3 py-2" {...form.register("amount", { valueAsNumber: true })} />
           {form.formState.errors.amount && <span className="text-xs text-red-600">{form.formState.errors.amount.message}</span>}
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-sm" htmlFor="currency">Moeda</label>
          <input id="currency" className="rounded-xl border px-3 py-2" {...form.register("currency")} />
         </div>
         <div className="flex flex-col gap-1">
           <label className="text-sm" htmlFor="source_account_id">Conta origem</label>
           <input id="source_account_id" className="rounded-xl border px-3 py-2" {...form.register("source_account_id")} />
         </div>
         <div className="flex flex-col gap-1">
           <label className="text-sm" htmlFor="target_account_id">Conta destino</label>
           <input id="target_account_id" className="rounded-xl border px-3 py-2" {...form.register("target_account_id")} />
         </div>
         <div className="flex flex-col gap-1 md:col-span-2">
           <label className="text-sm" htmlFor="reference">Referência</label>
           <input id="reference" className="rounded-xl border px-3 py-2" {...form.register("reference")} />
         </div>
        <div className="flex items-center gap-2 md:col-span-2">
          <button className="rounded-xl border px-4 py-2 disabled:opacity-50" disabled={isPending} type="submit">
            Guardar como Draft
          </button>
        </div>
      </form>

      {shownDraft && (
        <div className="rounded-2xl border p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Draft criado</h3>
              <p className="text-sm text-muted-foreground">ID: {shownDraft.id} • Estado: {shownDraft.state}</p>
            </div>
            <div className="flex gap-2">
              <button className="rounded-xl border px-3 py-2 disabled:opacity-50" disabled={approving} onClick={async () => {
                try {
                  const updated = await approve(shownDraft.id);
                  if (updated) setCreatedDraft(updated as Payment);
                } catch (e) {
                  console.error("approve error", e);
                }
              }}>
                Aprovar
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}